import Dexie, { type Table } from 'dexie';

export type EntryType = 'story' | 'poem' | 'writing';

export interface Book {
  id?: number;
  title: string;
  c1: string;
  c2: string;
  createdAt: number;
}

export interface Poem {
  id?: number;
  title: string;
  author: string;
  line?: string;
  createdAt: number;
}

export interface Entry {
  id?: number;
  date: string; // YYYY-MM-DD
  type: EntryType;
  bookId?: number;
  poemId?: number;
  chars?: string[];
  photo?: string;
  note?: string;
  restored?: boolean;
  createdAt: number;
}

export interface Wish {
  id?: number;
  title: string;
  need: number;
  redeemedAt?: number;
  createdAt: number;
}

class GardenDB extends Dexie {
  books!: Table<Book, number>;
  poems!: Table<Poem, number>;
  entries!: Table<Entry, number>;
  wishes!: Table<Wish, number>;
  settings!: Table<{ key: string; value: unknown }, string>;

  constructor() {
    super('goodnight-garden');
    this.version(1).stores({
      books: '++id, title, createdAt',
      poems: '++id, title, createdAt',
      entries: '++id, date, type, createdAt, bookId, poemId',
      wishes: '++id, createdAt',
      settings: 'key',
    });
  }
}

export const db = new GardenDB();

const POEM_SEED: Omit<Poem, 'id' | 'createdAt'>[] = [
  { title: '静夜思', author: '李白', line: '床前明月光，疑是地上霜。' },
  { title: '春晓', author: '孟浩然', line: '春眠不觉晓，处处闻啼鸟。' },
  { title: '咏鹅', author: '骆宾王', line: '鹅，鹅，鹅，曲项向天歌。' },
  { title: '悯农', author: '李绅', line: '锄禾日当午，汗滴禾下土。' },
  { title: '登鹳雀楼', author: '王之涣', line: '白日依山尽，黄河入海流。' },
  { title: '相思', author: '王维', line: '红豆生南国，春来发几枝。' },
  { title: '画', author: '王维', line: '远看山有色，近听水无声。' },
  { title: '江雪', author: '柳宗元', line: '千山鸟飞绝，万径人踪灭。' },
  { title: '池上', author: '白居易', line: '小娃撑小艇，偷采白莲回。' },
  { title: '村居', author: '高鼎', line: '草长莺飞二月天，拂堤杨柳醉春烟。' },
  { title: '咏柳', author: '贺知章', line: '碧玉妆成一树高，万条垂下绿丝绦。' },
  { title: '早发白帝城', author: '李白', line: '朝辞白帝彩云间，千里江陵一日还。' },
  { title: '望庐山瀑布', author: '李白', line: '日照香炉生紫烟，遥看瀑布挂前川。' },
  { title: '赠汪伦', author: '李白', line: '李白乘舟将欲行，忽闻岸上踏歌声。' },
  { title: '山行', author: '杜牧', line: '远上寒山石径斜，白云生处有人家。' },
  { title: '清明', author: '杜牧', line: '清明时节雨纷纷，路上行人欲断魂。' },
  { title: '九月九日忆山东兄弟', author: '王维', line: '独在异乡为异客，每逢佳节倍思亲。' },
  { title: '游子吟', author: '孟郊', line: '慈母手中线，游子身上衣。' },
  { title: '寻隐者不遇', author: '贾岛', line: '松下问童子，言师采药去。' },
  { title: '小池', author: '杨万里', line: '泉眼无声惜细流，树阴照水爱晴柔。' },
  { title: '风', author: '李峤', line: '解落三秋叶，能开二月花。' },
  { title: '梅花', author: '王安石', line: '墙角数枝梅，凌寒独自开。' },
];

export async function initApp() {
  const seeded = await db.settings.get('seeded');
  if (!seeded) {
    const now = Date.now();
    await db.poems.bulkAdd(
      POEM_SEED.map((p, i) => ({ ...p, createdAt: now + i }))
    );
    await db.settings.put({ key: 'seeded', value: true });
  }
}

export const COVER_PALETTE: [string, string][] = [
  ['#F2A0B0', '#D96A84'],
  ['#E0B09A', '#B87660'],
  ['#C9A8D8', '#8E6BA8'],
  ['#D8A8C8', '#A06A8A'],
  ['#F2A0B4', '#C46A80'],
  ['#E0B0C0', '#B8768E'],
  ['#C9B0D0', '#8A6A9A'],
  ['#E79AA6', '#B06A7E'],
];

export function colorFor(title: string): [string, string] {
  let h = 0;
  for (let i = 0; i < title.length; i++) h = (h * 31 + title.charCodeAt(i)) % 997;
  return COVER_PALETTE[h % COVER_PALETTE.length];
}
