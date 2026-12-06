import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { db, type Book, type Entry, type Poem } from '../db';
import { formatDate } from '../lib/date';

export default function MemoryCard({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const [note, setNote] = useState(entry.note ?? '');
  const [editing, setEditing] = useState(false);

  const book = useLiveQuery<Book | undefined>(
    () => (entry.bookId ? db.books.get(entry.bookId) : Promise.resolve(undefined)),
    [entry.bookId]
  );
  const poem = useLiveQuery<Poem | undefined>(
    () => (entry.poemId ? db.poems.get(entry.poemId) : Promise.resolve(undefined)),
    [entry.poemId]
  );
  const count = useLiveQuery(async () => {
    if (entry.type === 'story' && entry.bookId) {
      return db.entries.where('bookId').equals(entry.bookId).count();
    }
    if (entry.type === 'poem' && entry.poemId) {
      return db.entries.where('poemId').equals(entry.poemId).count();
    }
    return 1;
  }, [entry.id], 1);

  let title: string;
  const meta: string[] = [];
  const canNote = !entry.restored && entry.type !== 'poem';

  if (entry.restored) {
    title = '补回来的一天';
    meta.push('恢复券');
  } else if (entry.type === 'story') {
    title = `《${book?.title ?? '故事书'}》`;
    meta.push(`第 ${count} 次读`);
  } else if (entry.type === 'poem') {
    title = `《${poem?.title ?? '古诗'}》`;
    meta.push(`第 ${count} 次背`);
    if (poem?.author) meta.push(poem.author);
  } else {
    title = `写了：${entry.chars?.join(' ') || '几个字'}`;
    meta.push(`${entry.chars?.length ?? 0} 个字`);
  }

  const quote =
    entry.restored
      ? '「这一天用恢复券补上了。」'
      : entry.type === 'poem'
        ? poem?.line
          ? `「${poem.line}」`
          : ''
        : note
          ? `「${note}」`
          : '';

  const saveNote = async () => {
    if (entry.id) await db.entries.update(entry.id, { note: note.trim() });
    setEditing(false);
  };

  const remove = async () => {
    if (!entry.id) return;
    if (!window.confirm('删掉这条记录？')) return;
    await db.entries.delete(entry.id);
    onClose();
  };

  return (
    <div className="memory-card">
      <div className="memory-top">
        <span className="memory-date">{formatDate(entry.date)}</span>
        <button className="memory-close" onClick={onClose} aria-label="关闭">×</button>
      </div>
      <div className="memory-title">{title}</div>
      {entry.photo && <img className="memory-photo" src={entry.photo} alt="那天写的字" />}

      {editing ? (
        <div className="note-edit">
          <textarea
            autoFocus
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="娃说了什么？记一句在这儿"
            rows={3}
          />
          <div className="note-actions">
            <button onClick={() => setEditing(false)}>取消</button>
            <button className="save" onClick={saveNote}>保存</button>
          </div>
        </div>
      ) : quote ? (
        <div
          className={`memory-quote ${canNote ? 'editable' : ''}`}
          onClick={() => canNote && setEditing(true)}
        >
          {quote}
          {canNote && <span className="quote-edit">改</span>}
        </div>
      ) : canNote ? (
        <button className="note-add" onClick={() => setEditing(true)}>＋ 记一句娃说的话</button>
      ) : null}

      <div className="memory-bottom">
        <div className="memory-meta">
          {meta.map((m) => <span key={m}>{m}</span>)}
        </div>
        <button className="memory-delete" onClick={remove}>删掉</button>
      </div>
    </div>
  );
}
