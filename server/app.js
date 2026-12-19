import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import crypto from 'crypto';

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

/* ---------- قاعدة البيانات ---------- */
let connectionPromise = null;
async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGODB_URI).catch((err) => {
      connectionPromise = null;
      throw err;
    });
  }
  await connectionPromise;
}

const itemSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['service', 'accessory', 'phone'], required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    price: { type: Number, default: null }, // null = "اسأل عن السعر"
    image: { type: String, default: '' },
    badge: { type: String, default: '', trim: true },
    active: { type: Boolean, default: true },
    sort: { type: Number, default: 0 },
  },
  { timestamps: true }
);
const Item = mongoose.models.Item || mongoose.model('Item', itemSchema);

/* إعدادات الموقع: إظهار/إخفاء قسمي الإكسسوارات وتليفونات للبيع من لوحة التحكم */
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'site', unique: true },
    accessoriesEnabled: { type: Boolean, default: true },
    phonesEnabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);
const Settings = mongoose.models.Settings || mongoose.model('Settings', settingsSchema);

async function getSettings() {
  const doc = await Settings.findOneAndUpdate(
    { key: 'site' },
    { $setOnInsert: { key: 'site', accessoriesEnabled: true, phonesEnabled: true } },
    { upsert: true, new: true }
  );
  return { accessoriesEnabled: doc.accessoriesEnabled !== false, phonesEnabled: doc.phonesEnabled !== false };
}

/* بيانات بداية قابلة للتعديل من لوحة التحكم — من غير أسعار مخترعة */
const SEED = [
  { type: 'service', title: 'تغيير شاشات', description: 'شاشتك اتكسرت أو اللمس وقف؟ بنركب شاشة وقطع غيار عالية الجودة ونختبرها قدامك قبل ما تستلم.', badge: 'الأكثر طلبًا', sort: 1 },
  { type: 'service', title: 'تغيير بطاريات', description: 'بطارية بتفضى بسرعة أو بتنفخ؟ بنبدلها ببطارية عالية الجودة ومضمونة وترجع تعيش يومك كله.', sort: 2 },
  { type: 'service', title: 'سوكت شحن ومنفذ USB', description: 'الشحن بيقطع أو السوكت مهزوز؟ بنصلحه أو نغيره ويرجع يشحن زي الأول.', sort: 3 },
  { type: 'service', title: 'صيانة أعطال الهواتف والبوردة', description: 'موبايل مش بيفتح، بيهنّج، أو وقع في مية؟ بنشخص العطل ونصلحه بقطع غيار عالية الجودة وبتكلفة مناسبة، ونقولك الحل قبل ما نبدأ.', sort: 4 },
  { type: 'accessory', title: 'جرابات وكفرات حماية', description: 'كفرات قوية وشيك لموديلات كتير — عدّل المنتج ده من لوحة التحكم وحط اللي عندك فعلًا.', sort: 1 },
  { type: 'accessory', title: 'اسكرينات حماية', description: 'اسكرينة تحمي شاشتك من الكسر والخدش، تركيب نضيف من غير فقاعات.', sort: 2 },
  { type: 'accessory', title: 'شواحن وكابلات', description: 'شواحن سريعة وكابلات أصلية تعيش معاك — عدّل المنتج ده وحط أسعارك.', sort: 3 },
  { type: 'phone', title: 'تليفونات للبيع', description: 'هنا هتظهر التليفونات المتاحة للبيع — ضيف كل تليفون من لوحة التحكم باسمه وسعره وصورته.', badge: 'قريبًا', sort: 1 },
];

async function seedIfEmpty() {
  const count = await Item.countDocuments();
  if (count === 0) await Item.insertMany(SEED);
}

/* ---------- حماية الأدمن ---------- */
const SECRET = () => process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || '';
function makeToken() {
  const payload = Buffer.from(JSON.stringify({ admin: true, exp: Date.now() + 1000 * 60 * 60 * 12 })).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}
function requireAdmin(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return res.status(401).json({ error: 'غير مصرح' });
  const expected = crypto.createHmac('sha256', SECRET()).update(payload).digest('base64url');
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return res.status(401).json({ error: 'غير مصرح' });
  }
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (!data.admin || data.exp < Date.now()) return res.status(401).json({ error: 'انتهت الجلسة، سجل دخول تاني' });
  } catch {
    return res.status(401).json({ error: 'غير مصرح' });
  }
  next();
}

/* ---------- المسارات ---------- */
app.get('/api/health', async (req, res) => {
  try {
    await connectDB();
    res.json({ ok: true, db: 'connected' });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'قاعدة البيانات مش متصلة، راجع MONGODB_URI' });
  }
});

app.get('/api/settings', async (req, res) => {
  try {
    await connectDB();
    res.json(await getSettings());
  } catch (err) {
    res.status(500).json({ error: 'حصلت مشكلة في جلب إعدادات الموقع' });
  }
});

app.get('/api/items', async (req, res) => {
  try {
    await connectDB();
    await seedIfEmpty();
    const settings = await getSettings();
    const hiddenTypes = [
      ...(!settings.accessoriesEnabled ? ['accessory'] : []),
      ...(!settings.phonesEnabled ? ['phone'] : []),
    ];
    if (req.query.type && hiddenTypes.includes(req.query.type)) return res.json([]);
    const filter = { active: true };
    if (hiddenTypes.length) filter.type = { $nin: hiddenTypes };
    if (req.query.type) filter.type = req.query.type;
    const items = await Item.find(filter).sort({ sort: 1, createdAt: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'حصلت مشكلة في جلب البيانات' });
  }
});

app.post('/api/admin/login', (req, res) => {
  if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: 'ADMIN_PASSWORD مش متظبطة في متغيرات البيئة' });
  if (req.body?.password !== process.env.ADMIN_PASSWORD) return res.status(401).json({ error: 'كلمة المرور غلط' });
  res.json({ token: makeToken() });
});

app.get('/api/admin/settings', requireAdmin, async (req, res) => {
  try {
    await connectDB();
    res.json(await getSettings());
  } catch {
    res.status(500).json({ error: 'حصلت مشكلة في جلب إعدادات الموقع' });
  }
});

app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const update = {};
    if (typeof req.body?.accessoriesEnabled === 'boolean') update.accessoriesEnabled = req.body.accessoriesEnabled;
    if (typeof req.body?.phonesEnabled === 'boolean') update.phonesEnabled = req.body.phonesEnabled;
    if (!Object.keys(update).length) return res.status(400).json({ error: 'مفيش إعدادات صحيحة للحفظ' });
    const doc = await Settings.findOneAndUpdate(
      { key: 'site' },
      { $set: update, $setOnInsert: { key: 'site' } },
      { upsert: true, new: true }
    );
    res.json({ accessoriesEnabled: doc.accessoriesEnabled !== false, phonesEnabled: doc.phonesEnabled !== false });
  } catch {
    res.status(500).json({ error: 'معرفناش نحفظ إعدادات الموقع' });
  }
});

app.get('/api/admin/items', requireAdmin, async (req, res) => {
  try {
    await connectDB();
    await seedIfEmpty();
    res.json(await Item.find().sort({ type: 1, sort: 1, createdAt: 1 }));
  } catch {
    res.status(500).json({ error: 'حصلت مشكلة في جلب البيانات' });
  }
});

const clean = (body) => ({
  type: ['service', 'accessory', 'phone'].includes(body.type) ? body.type : 'service',
  title: String(body.title || '').trim(),
  description: String(body.description || '').trim(),
  price: body.price === '' || body.price == null ? null : Number(body.price),
  image: String(body.image || '').trim(),
  badge: String(body.badge || '').trim(),
  active: body.active !== false,
  sort: Number(body.sort) || 0,
});

app.post('/api/admin/items', requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const data = clean(req.body || {});
    if (!data.title) return res.status(400).json({ error: 'الاسم مطلوب' });
    res.status(201).json(await Item.create(data));
  } catch {
    res.status(500).json({ error: 'معرفناش نضيف العنصر' });
  }
});

app.put('/api/admin/items/:id', requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const data = clean(req.body || {});
    if (!data.title) return res.status(400).json({ error: 'الاسم مطلوب' });
    const item = await Item.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!item) return res.status(404).json({ error: 'العنصر مش موجود' });
    res.json(item);
  } catch {
    res.status(500).json({ error: 'معرفناش نعدل العنصر' });
  }
});

app.delete('/api/admin/items/:id', requireAdmin, async (req, res) => {
  try {
    await connectDB();
    await Item.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'معرفناش نحذف العنصر' });
  }
});

export default app;
