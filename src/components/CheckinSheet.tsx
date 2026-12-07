import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useRef, useState } from 'react';
import { colorFor, db, type Book, type Poem } from '../db';
import { todayKey } from '../lib/date';
import { fileToDataUrl } from '../lib/file';
import { CameraIcon, PencilIcon, StarIcon } from './icons';
import { PrimaryButton, Sheet } from './Sheet';

const CHARS = ['山', '水', '田', '日', '月', '人', '口', '手', '上', '下', '大', '小', '火', '木', '土'];

export default function CheckinSheet({
  mode,
  onClose,
  flash,
}: {
  mode: 'books' | 'poems' | 'writing';
  onClose: () => void;
  flash: (msg: string, garden?: boolean) => void;
}) {
  if (mode === 'books') return <BooksSheet onClose={onClose} flash={flash} />;
  if (mode === 'poems') return <PoemsSheet onClose={onClose} flash={flash} />;
  return <WritingSheet onClose={onClose} flash={flash} />;
}

/* ------------------------------- books ------------------------------- */
function BooksSheet({ onClose, flash }: { onClose: () => void; flash: (m: string, garden?: boolean) => void }) {
  const books = useLiveQuery(() => db.books.toArray(), [], [] as Book[]);
  const storyEntries = useLiveQuery(
    () => db.entries.where('type').equals('story').toArray(),
    [],
    []
  );
  const [picked, setPicked] = useState<number[]>([]);
  const [tab, setTab] = useState<'shelf' | 'recent'>('shelf');
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editing, setEditing] = useState<Book | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const counts = useMemo(() => {
    const m = new Map<number, number>();
    storyEntries.forEach((e) => {
      if (e.bookId) m.set(e.bookId, (m.get(e.bookId) ?? 0) + 1);
    });
    return m;
  }, [storyEntries]);

  const lastRead = useMemo(() => {
    const m = new Map<number, number>();
    storyEntries.forEach((e) => {
      if (e.bookId) m.set(e.bookId, Math.max(m.get(e.bookId) ?? 0, e.createdAt));
    });
    return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
  }, [storyEntries]);

  const list = tab === 'shelf' ? books : lastRead.map((id) => books.find((b) => b.id === id)).filter((b): b is Book => !!b);

  const toggle = (id: number) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const addBook = async () => {
    const t = newTitle.trim();
    if (!t) return;
    const existing = books.find((b) => b.title === t);
    if (existing?.id) {
      setPicked((p) => (p.includes(existing.id!) ? p : [...p, existing.id!]));
    } else {
      const [c1, c2] = colorFor(t);
      const id = (await db.books.add({ title: t, c1, c2, createdAt: Date.now() })) as number;
      setPicked((p) => [...p, id]);
    }
    setNewTitle('');
    setAdding(false);
  };

  const saveRename = async () => {
    const t = editTitle.trim();
    if (!editing?.id || !t) return;
    await db.books.update(editing.id, { title: t });
    flash('名字改好了');
    setEditing(null);
    setEditTitle('');
  };

  const done = async () => {
    const now = Date.now();
    await db.entries.bulkAdd(
      picked.map((id, i) => ({
        date: todayKey(),
        type: 'story' as const,
        bookId: id,
        createdAt: now + i,
      }))
    );
    flash(picked.length > 1 ? `记下了 · 今晚 ${picked.length} 本` : '记下了', true);
    onClose();
  };

  return (
    <Sheet
      title="今晚读了哪几本？"
      sub="同一本读好几遍也算，点封面可以选多本"
      onClose={onClose}
      footer={
        editMode ? (
          editing ? (
            <div className="add-form">
              <input
                autoFocus
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') saveRename(); }}
                placeholder="新的书名"
                className="text-input"
              />
              <button className="small-btn" onClick={saveRename}>保存</button>
            </div>
          ) : (
            <div className="edit-hint">点一本书，改它的名字</div>
          )
        ) : (
          <>
            {adding && (
              <div className="add-form">
                <input
                  autoFocus
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') addBook(); }}
                  placeholder="输入书名"
                  className="text-input"
                />
                <button className="small-btn" onClick={addBook}>添加</button>
              </div>
            )}
            <PrimaryButton onClick={done} disabled={picked.length === 0}>
              完成 · 已选 {picked.length} 本
            </PrimaryButton>
          </>
        )
      }
    >
      <div className="seg-row">
        <div className="seg">
          <button className={tab === 'shelf' ? 'on' : ''} onClick={() => setTab('shelf')}>家庭书房</button>
          <button className={tab === 'recent' ? 'on' : ''} onClick={() => setTab('recent')}>最近读过</button>
        </div>
        <button
          className="seg-edit"
          onClick={() => {
            setEditMode((m) => !m);
            setEditing(null);
            setEditTitle('');
            setAdding(false);
          }}
        >
          {editMode ? '完成' : '编辑'}
        </button>
      </div>

      <div className="book-grid">
        {list.map((b) => {
          const on = picked.includes(b.id!);
          const isEditing = editing?.id === b.id;
          return (
            <button
              key={b.id}
              className="book-cell"
              onClick={() => {
                if (editMode) {
                  setEditing(b);
                  setEditTitle(b.title);
                } else {
                  toggle(b.id!);
                }
              }}
            >
              <div className="book-cell-cover">
                <div
                  className={`book-cover ${(on && !editMode) || isEditing ? 'selected' : ''}`}
                  style={{ background: `linear-gradient(152deg,${b.c1},${b.c2})` }}
                >
                  <div className="book-spine" />
                  <div className="book-title">{b.title}</div>
                  <div className="book-foot">
                    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                      <path d="M5 1 C5.4 3.4 6.6 4.6 9 5 C6.6 5.4 5.4 6.6 5 9 C4.6 6.6 3.4 5.4 1 5 C3.4 4.6 4.6 3.4 5 1 Z" fill="rgba(255,255,255,0.8)" />
                    </svg>
                    绘本
                  </div>
                </div>
                {on && !editMode && <div className="book-check">✓</div>}
                {editMode && (
                  <div className="book-edit-badge"><PencilIcon size={10} color="#C4667E" /></div>
                )}
              </div>
              <div className={`book-sub ${on && !editMode ? 'on' : ''}`}>
                {counts.get(b.id!) ? `读过 ${counts.get(b.id!)} 次` : '还没读过'}
              </div>
            </button>
          );
        })}
        {!editMode && (
          <button className="book-cell book-add" onClick={() => setAdding((a) => !a)}>
            <div className="book-add-box"><span>＋</span></div>
            <div className="book-sub">添加绘本</div>
          </button>
        )}
      </div>

      {list.length === 0 && (
        <div className="sheet-empty">书房还空着，点「添加绘本」把家里的书放进来</div>
      )}
    </Sheet>
  );
}

/* ------------------------------- poems ------------------------------- */
function PoemsSheet({ onClose, flash }: { onClose: () => void; flash: (m: string, garden?: boolean) => void }) {
  const poems = useLiveQuery(() => db.poems.toArray(), [], [] as Poem[]);
  const poemEntries = useLiveQuery(() => db.entries.where('type').equals('poem').toArray(), [], []);
  const [picked, setPicked] = useState<number[]>([]);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');

  const counts = useMemo(() => {
    const m = new Map<number, number>();
    poemEntries.forEach((e) => {
      if (e.poemId) m.set(e.poemId, (m.get(e.poemId) ?? 0) + 1);
    });
    return m;
  }, [poemEntries]);

  const toggle = (id: number) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const addPoem = async () => {
    const t = title.trim();
    if (!t) return;
    const existing = poems.find((p) => p.title === t);
    if (existing?.id) {
      setPicked((p) => (p.includes(existing.id!) ? p : [...p, existing.id!]));
    } else {
      const id = (await db.poems.add({
        title: t,
        author: author.trim() || '佚名',
        createdAt: Date.now(),
      })) as number;
      setPicked((p) => [...p, id]);
    }
    setTitle('');
    setAuthor('');
    setAdding(false);
  };

  const done = async () => {
    const now = Date.now();
    await db.entries.bulkAdd(
      picked.map((id, i) => ({
        date: todayKey(),
        type: 'poem' as const,
        poemId: id,
        createdAt: now + i,
      }))
    );
    flash(picked.length > 1 ? `记下了 · 今晚 ${picked.length} 首` : '记下了', true);
    onClose();
  };

  return (
    <Sheet
      title="今天背了哪首？"
      sub="同一首诗反复背，会盖更多印章；背熟了，星星会越来越亮"
      onClose={onClose}
      footer={
        <>
          {adding && (
            <div className="add-form">
              <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="诗名" className="text-input" />
              <input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="作者（可空）" className="text-input" />
              <button className="small-btn" onClick={addPoem}>添加</button>
            </div>
          )}
          <PrimaryButton onClick={done} disabled={picked.length === 0}>
            完成 · 已选 {picked.length} 首
          </PrimaryButton>
        </>
      }
    >
      <div className="poem-list">
        {poems.map((p) => {
          const on = picked.includes(p.id!);
          return (
            <button key={p.id} className={`poem-row ${on ? 'on' : ''}`} onClick={() => toggle(p.id!)}>
              <div className="poem-badge"><StarIcon size={17} color={on ? '#C06A80' : '#C2A6B0'} /></div>
              <div className="poem-main">
                <div className="poem-title">{p.title}<em>{p.author}</em></div>
                <div className="poem-sub">
                  {counts.get(p.id!) ? `背过 ${counts.get(p.id!)} 次` : '还没背过'}
                </div>
              </div>
              <div className="poem-dots">
                {[0, 1, 2].map((n) => (
                  <i key={n} className={(counts.get(p.id!) ?? 0) > n * 2 ? 'lit' : ''} />
                ))}
              </div>
            </button>
          );
        })}
        <button className="poem-row add-row" onClick={() => setAdding((a) => !a)}>
          <div className="poem-badge">＋</div>
          <div className="poem-main"><div className="poem-title">添加一首诗</div></div>
        </button>
      </div>
    </Sheet>
  );
}

/* ------------------------------- writing ------------------------------- */
function WritingSheet({ onClose, flash }: { onClose: () => void; flash: (m: string, garden?: boolean) => void }) {
  const [chars, setChars] = useState<string[]>([]);
  const [photo, setPhoto] = useState<string | undefined>();
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const custom = useLiveQuery(
    async () => ((await db.settings.get('customChars'))?.value as string[]) ?? [],
    [],
    [] as string[]
  );

  const addChars = async () => {
    const list = Array.from(
      new Set(draft.trim().split(/[\s,，、]+/).join('').split(''))
    ).filter(Boolean).slice(0, 8);
    if (!list.length) return;
    setChars((c) => [...c, ...list.filter((x) => !c.includes(x))]);
    const merged = Array.from(new Set([...custom, ...list])).slice(-40);
    await db.settings.put({ key: 'customChars', value: merged });
    setDraft('');
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      setPhoto(await fileToDataUrl(f));
    } catch {
      flash('这张照片读不出来');
    }
  };

  const done = async () => {
    await db.entries.add({
      date: todayKey(),
      type: 'writing',
      chars,
      photo,
      createdAt: Date.now(),
    });
    flash('记下了', true);
    onClose();
  };

  return (
    <Sheet
      title="今天练了什么字？"
      sub="拍张照片，会存进写字的小时间轴，几个月后回头看很有意思"
      onClose={onClose}
      footer={
        <PrimaryButton onClick={done} disabled={chars.length === 0 && !photo}>
          完成 · 记下 {chars.length} 个字
        </PrimaryButton>
      }
    >
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={onFile} />
      <button className={`photo-pick ${photo ? 'has' : ''}`} onClick={() => inputRef.current?.click()}>
        {photo ? (
          <img src={photo} alt="今天写的字" />
        ) : (
          <>
            <CameraIcon />
            <span className="photo-main">拍下今天写的字</span>
            <span className="photo-hint">也可以从相册里选</span>
          </>
        )}
      </button>

      <div className="chars-label">写了哪几个字？</div>
      <div className="chars">
        {[...CHARS, ...custom.filter((c) => !CHARS.includes(c))].map((ch) => {
          const on = chars.includes(ch);
          return (
            <button
              key={ch}
              className={`char ${on ? 'on' : ''}`}
              onClick={() => setChars((c) => (c.includes(ch) ? c.filter((x) => x !== ch) : [...c, ch]))}
            >
              {ch}
            </button>
          );
        })}
      </div>
      <div className="char-add">
        <input
          className="text-input"
          value={draft}
          maxLength={8}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') addChars(); }}
          placeholder="输入今天练的字，可以输多个"
        />
        <button className="small-btn" onClick={addChars}>加上</button>
      </div>
    </Sheet>
  );
}
