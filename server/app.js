import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import crypto from 'crypto';
import { OG_IMAGE_PNG_BASE64 } from './og-image.js';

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

/* صور مرفوعة من لوحة التحكم: بتتضغط في المتصفح وتتحفظ في MongoDB نفسها،
   فمش محتاجة أي خدمة تخزين خارجية على Vercel. */
const imageSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, enum: ['image/webp', 'image/jpeg', 'image/png'], required: true },
    size: { type: Number, required: true },
  },
  { timestamps: true }
);
const UploadedImage = mongoose.models.UploadedImage || mongoose.model('UploadedImage', imageSchema);
const MAX_IMAGE_BYTES = 450 * 1024;
const uploadedImageId = (value) => String(value || '').match(/^\/api\/images\/([a-f0-9]{24})$/i)?.[1] || null;
async function deleteUploadedImage(value) {
  const id = uploadedImageId(value);
  if (id) await UploadedImage.findByIdAndDelete(id).catch(() => {});
}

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
/* صورة معاينة اللينك 1200x630 — PNG من نص Base64، من غير قاعدة بيانات */
const ogImageBuffer = Buffer.from(OG_IMAGE_PNG_BASE64, 'base64');
app.get(['/api/og-image.png', '/og-image-v2.png'], (req, res) => {
  res.set({
    'Content-Type': 'image/png',
    'Content-Length': ogImageBuffer.length,
    'Cache-Control': 'public, max-age=86400, s-maxage=604800',
  });
  res.send(ogImageBuffer);
});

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

app.get('/api/images/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'الصورة مش موجودة' });
    await connectDB();
    const image = await UploadedImage.findById(req.params.id).lean();
    if (!image) return res.status(404).json({ error: 'الصورة مش موجودة' });
    res.set({
      'Content-Type': image.contentType,
      'Content-Length': image.size,
      'Cache-Control': 'public, max-age=31536000, immutable',
    });
    res.send(image.data.buffer ? Buffer.from(image.data.buffer) : image.data);
  } catch {
    res.status(500).json({ error: 'حصلت مشكلة في جلب الصورة' });
  }
});

app.post('/api/admin/images', requireAdmin, async (req, res) => {
  try {
    const match = String(req.body?.dataUrl || '').match(/^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return res.status(400).json({ error: 'الصورة مش صالحة، اختار JPG أو PNG أو WebP' });
    const data = Buffer.from(match[2], 'base64');
    if (!data.length) return res.status(400).json({ error: 'الصورة فاضية، اختار صورة تانية' });
    if (data.length > MAX_IMAGE_BYTES) return res.status(413).json({ error: 'الصورة كبيرة، الحد الأقصى بعد الضغط 450 كيلوبايت' });
    const signatures = {
      'image/jpeg': data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff,
      'image/png': data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
      'image/webp': data.subarray(0, 4).toString() === 'RIFF' && data.subarray(8, 12).toString() === 'WEBP',
    };
    if (!signatures[match[1]]) return res.status(400).json({ error: 'ملف الصورة مش سليم، جرّب صورة تانية' });
    await connectDB();
    const image = await UploadedImage.create({ data, contentType: match[1], size: data.length });
    res.status(201).json({ url: `/api/images/${image._id}`, size: image.size });
  } catch {
    res.status(500).json({ error: 'معرفناش نرفع الصورة، جرّب تاني' });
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

const cleanImage = (value) => {
  const image = String(value || '').trim();
  if (!image || uploadedImageId(image)) return image;
  try {
    const url = new URL(image);
    if (['http:', 'https:'].includes(url.protocol) && image.length <= 2048) return image;
  } catch { /* رابط قديم غير صالح */ }
  throw new Error('INVALID_IMAGE');
};
const clean = (body) => ({
  type: ['service', 'accessory', 'phone'].includes(body.type) ? body.type : 'service',
  title: String(body.title || '').trim(),
  description: String(body.description || '').trim(),
  price: body.price === '' || body.price == null ? null : Number(body.price),
  image: cleanImage(body.image),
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
  } catch (err) {
    if (err.message === 'INVALID_IMAGE') return res.status(400).json({ error: 'الصورة مش صالحة، ارفع صورة من الجهاز' });
    res.status(500).json({ error: 'معرفناش نضيف العنصر' });
  }
});

app.put('/api/admin/items/:id', requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const data = clean(req.body || {});
    if (!data.title) return res.status(400).json({ error: 'الاسم مطلوب' });
    const previous = await Item.findById(req.params.id).select('image').lean();
    if (!previous) return res.status(404).json({ error: 'العنصر مش موجود' });
    const item = await Item.findByIdAndUpdate(req.params.id, data, { new: true });
    if (previous.image && previous.image !== data.image) await deleteUploadedImage(previous.image);
    res.json(item);
  } catch (err) {
    if (err.message === 'INVALID_IMAGE') return res.status(400).json({ error: 'الصورة مش صالحة، ارفع صورة من الجهاز' });
    res.status(500).json({ error: 'معرفناش نعدل العنصر' });
  }
});

app.delete('/api/admin/items/:id', requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const item = await Item.findByIdAndDelete(req.params.id);
    if (item?.image) await deleteUploadedImage(item.image);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'معرفناش نحذف العنصر' });
  }
});

export default app;
