import { useEffect, useMemo, useState } from 'react';
import { LOGO_DATA_URI } from './logo.js';

const OWNER_NAME = 'Mohamed Ismail';
const SHOP_ADDRESS = 'وسط البلد – شارع عبد العزيز';
const PHONES = [
  { local: '01109115996', international: '201109115996' },
  { local: '01109115995', international: '201109115995' },
];
// الرقم الأساسي للواتساب قابل للتغيير من متغيرات البيئة، وافتراضيًا الرقم الأول.
const WHATSAPP = import.meta.env.VITE_WHATSAPP_NUMBER || PHONES[0].international;
const waLink = (text, number = WHATSAPP) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

function ContactButtons({ className = '', message = 'السلام عليكم، عايز أستفسر عن صيانة موبايلي' }) {
  return (
    <div className={`contact-buttons ${className}`}>
      {PHONES.map((phone) => (
        <span className="contact-pair" key={phone.local}>
          <a className="btn btn-contact" href={`tel:+${phone.international}`} aria-label={`اتصال برقم ${phone.local}`}>
            ☎ اتصال <span className="phone-number" dir="ltr">{phone.local}</span>
          </a>
          <a
            className="btn btn-contact btn-whatsapp"
            href={waLink(message, phone.local === PHONES[0].local ? WHATSAPP : phone.international)}
            target="_blank"
            rel="noreferrer"
            aria-label={`واتساب رقم ${phone.local}`}
          >
            واتساب <span className="phone-number" dir="ltr">{phone.local}</span>
          </a>
        </span>
      ))}
    </div>
  );
}

const TYPE_LABELS = { service: 'خدمة صيانة', accessory: 'إكسسوار', phone: 'تليفون للبيع' };

const FALLBACK = [
  { _id: 'f1', type: 'service', title: 'تغيير شاشات', description: 'شاشتك اتكسرت أو اللمس وقف؟ بنركب شاشة وقطع غيار عالية الجودة ونختبرها قدامك قبل ما تستلم.', badge: 'الأكثر طلبًا', price: null },
  { _id: 'f2', type: 'service', title: 'تغيير بطاريات', description: 'بطارية بتفضى بسرعة أو بتنفخ؟ بنبدلها ببطارية عالية الجودة ومضمونة وترجع تعيش يومك كله.', price: null },
  { _id: 'f3', type: 'service', title: 'سوكت شحن ومنفذ USB', description: 'الشحن بيقطع أو السوكت مهزوز؟ بنصلحه أو نغيره ويرجع يشحن زي الأول.', price: null },
  { _id: 'f4', type: 'service', title: 'صيانة أعطال الهواتف والبوردة', description: 'موبايل مش بيفتح أو وقع في مية؟ بنشخص العطل ونصلحه بقطع غيار عالية الجودة وبتكلفة مناسبة، ونقولك الحل قبل ما نبدأ.', price: null },
  { _id: 'f5', type: 'accessory', title: 'جرابات وكفرات حماية', description: 'كفرات قوية وشيك لموديلات كتير.', price: null },
  { _id: 'f6', type: 'accessory', title: 'اسكرينات حماية', description: 'اسكرينة تحمي شاشتك من الكسر والخدش، تركيب نضيف من غير فقاعات.', price: null },
  { _id: 'f7', type: 'accessory', title: 'شواحن وكابلات', description: 'شواحن سريعة وكابلات أصلية تعيش معاك.', price: null },
  { _id: 'f8', type: 'phone', title: 'تليفونات للبيع', description: 'هنا هتظهر التليفونات المتاحة للبيع — تابعنا أو كلمنا واسأل عن المتاح.', badge: 'قريبًا', price: null },
];

function Card({ item }) {
  return (
    <article className="card">
      {item.image ? (
        <img className="card-img" src={item.image} alt={item.title} loading="lazy" />
      ) : (
        <div className="card-img card-img-empty" aria-hidden="true">
          {item.type === 'service' ? '🔧' : item.type === 'accessory' ? '🎧' : '📱'}
        </div>
      )}
      <div className="card-body">
        {item.badge && <span className="badge">{item.badge}</span>}
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <div className="card-foot">
          <strong className="price">
            {item.price != null ? `${Number(item.price).toLocaleString('ar-EG')} جنيه` : 'اسأل عن السعر'}
          </strong>
          <a className="btn btn-small" href={waLink(`السلام عليكم، عايز أستفسر عن: ${item.title}`)} target="_blank" rel="noreferrer">
            اطلب / استفسر
          </a>
        </div>
      </div>
    </article>
  );
}

function Section({ id, kicker, title, sub, items }) {
  if (!items.length) return null;
  return (
    <section className="section" id={id}>
      <div className="container">
        <p className="kicker">{kicker}</p>
        <h2>{title}</h2>
        <p className="section-sub">{sub}</p>
        <div className="grid">
          {items.map((item) => (
            <Card key={item._id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem('atlan-admin-token') || '');
  const [password, setPassword] = useState('');
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ type: 'service', title: '', description: '', price: '', image: '', badge: '', active: true, sort: 0 });
  const [editingId, setEditingId] = useState(null);

  const headers = useMemo(
    () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }),
    [token]
  );

  async function load() {
    const res = await fetch('/api/admin/items', { headers });
    if (!res.ok) throw new Error((await res.json()).error || 'حصلت مشكلة');
    setItems(await res.json());
  }

  useEffect(() => {
    if (token) load().catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function login(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'معرفناش نسجل دخول');
    sessionStorage.setItem('atlan-admin-token', data.token);
    setToken(data.token);
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    const url = editingId ? `/api/admin/items/${editingId}` : '/api/admin/items';
    const res = await fetch(url, { method: editingId ? 'PUT' : 'POST', headers, body: JSON.stringify(form) });
    if (!res.ok) return setError((await res.json()).error || 'حصلت مشكلة');
    setForm({ type: 'service', title: '', description: '', price: '', image: '', badge: '', active: true, sort: 0 });
    setEditingId(null);
    load();
  }

  async function remove(id) {
    if (!confirm('متأكد إنك عايز تحذف العنصر ده؟')) return;
    await fetch(`/api/admin/items/${id}`, { method: 'DELETE', headers });
    load();
  }

  if (!token) {
    return (
      <main className="admin container">
        <h1>لوحة تحكم عطلان فون</h1>
        <form className="admin-form" onSubmit={login}>
          <label>
            كلمة مرور الأدمن
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn" type="submit">دخول</button>
        </form>
        <p><a href="#/">← رجوع للموقع</a></p>
      </main>
    );
  }

  return (
    <main className="admin container">
      <div className="admin-head">
        <h1>لوحة التحكم</h1>
        <div>
          <a className="btn btn-ghost" href="#/">الموقع</a>{' '}
          <button className="btn btn-ghost" onClick={() => { sessionStorage.removeItem('atlan-admin-token'); setToken(''); }}>
            خروج
          </button>
        </div>
      </div>

      <form className="admin-form" onSubmit={submit}>
        <h2>{editingId ? 'تعديل عنصر' : 'إضافة خدمة / منتج'}</h2>
        <div className="form-grid">
          <label>
            النوع
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="service">خدمة صيانة</option>
              <option value="accessory">إكسسوار</option>
              <option value="phone">تليفون للبيع</option>
            </select>
          </label>
          <label>
            الاسم *
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="مثال: تغيير شاشة آيفون" />
          </label>
          <label>
            السعر بالجنيه (سيبه فاضي = اسأل عن السعر)
            <input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </label>
          <label>
            شارة (اختياري)
            <input value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} placeholder="مثال: الأكثر طلبًا" />
          </label>
          <label>
            رابط صورة (اختياري)
            <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://…" />
          </label>
          <label>
            الترتيب
            <input type="number" value={form.sort} onChange={(e) => setForm({ ...form, sort: e.target.value })} />
          </label>
        </div>
        <label>
          الوصف
          <textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>
        <label className="check">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
          ظاهر في الموقع
        </label>
        {error && <p className="error">{error}</p>}
        <div>
          <button className="btn" type="submit">{editingId ? 'حفظ التعديل' : 'إضافة'}</button>{' '}
          {editingId && (
            <button className="btn btn-ghost" type="button" onClick={() => setEditingId(null)}>
              إلغاء
            </button>
          )}
        </div>
      </form>

      <div className="admin-list">
        {items.map((item) => (
          <div className="admin-row" key={item._id}>
            <div>
              <strong>{item.title}</strong>{' '}
              <span className="muted">
                ({TYPE_LABELS[item.type]}) — {item.price != null ? `${item.price} جنيه` : 'اسأل عن السعر'}
                {!item.active && ' — مخفي'}
              </span>
              <p className="muted">{item.description}</p>
            </div>
            <div className="admin-actions">
              <button
                className="btn btn-small btn-ghost"
                onClick={() => {
                  setEditingId(item._id);
                  setForm({ ...item, price: item.price ?? '' });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                تعديل
              </button>
              <button className="btn btn-small btn-danger" onClick={() => remove(item._id)}>
                حذف
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function App() {
  const [items, setItems] = useState(FALLBACK);
  const [route, setRoute] = useState(() => window.location.hash);

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    fetch('/api/items')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (Array.isArray(data) && data.length) setItems(data);
      })
      .catch(() => {}); // لو الـ API لسه مش مربوط، البيانات الافتراضية شغالة
  }, []);

  if (route.startsWith('#admin')) return <Admin />;

  const by = (type) => items.filter((i) => i.type === type);

  return (
    <>
      <header className="header">
        <div className="topbar">
          <div className="container topbar-in">
            <span><strong>{OWNER_NAME}</strong> · 📍 {SHOP_ADDRESS}</span>
            <ContactButtons className="contact-buttons-compact" />
          </div>
        </div>
        <div className="container header-in">
          <a className="brand" href="#/">
            <img src={LOGO_DATA_URI} alt="عطلان فون | Atlan Phone" />
          </a>
          <nav>
            <a href="#services">الصيانة</a>
            <a href="#accessories">الإكسسوارات</a>
            <a href="#phones">تليفونات للبيع</a>
            <a href="#contact">كلمنا</a>
          </nav>
          <a className="btn btn-small" href={waLink('السلام عليكم، موبايلي عطلان وعايز أصلحه')} target="_blank" rel="noreferrer">
            صلّح موبايلك
          </a>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container hero-in">
            <div>
              <p className="hero-kicker">{OWNER_NAME} · صيانة أعطال الهواتف • قطع غيار عالية الجودة</p>
              <h1>
                موبايلك عطلان؟
                <span> هنرجعهولك شغال.</span>
              </h1>
              <p className="hero-sub">
                شاشة مكسورة، بطارية ميتة، شحن بيقطع، أو موبايل مش بيفتح أصلًا — هاته عندنا في {SHOP_ADDRESS}،
                هنشخص العطل ونصلحه بقطع غيار عالية الجودة وبتكلفة مناسبة، ونقولك الحل والتكلفة قبل ما نبدأ.
              </p>
              <p className="hero-address">📍 {SHOP_ADDRESS}</p>
              <ContactButtons className="contact-buttons-hero" message="السلام عليكم، موبايلي عطلان وعايز أصلحه" />
              <div className="hero-cta">
                <a className="btn btn-big btn-ghost-light" href="#services">
                  شوف خدمات الصيانة
                </a>
              </div>
              <ul className="hero-points">
                <li>✓ صيانة أعطال الهواتف</li>
                <li>✓ قطع غيار عالية الجودة</li>
                <li>✓ خدمة بتكلفة مناسبة</li>
              </ul>
            </div>
            <div className="hero-logo">
              <img src={LOGO_DATA_URI} alt="عطلان فون | Atlan Phone" />
            </div>
          </div>
        </section>

        <section className="strip">
          <div className="container strip-in">
            <div><strong>ابعت نوع موبايلك والعطل</strong><span>في رسالة واحدة</span></div>
            <div><strong>نرد عليك بالحل والتكلفة</strong><span>قبل ما نبدأ أي حاجة</span></div>
            <div><strong>استلم موبايلك شغال</strong><span>ومختبر قدامك</span></div>
          </div>
        </section>

        <Section
          id="services"
          kicker="خدمات الصيانة"
          title="أي عطل… له حل عندنا"
          sub="من الشاشة المكسورة لأعطال البوردة، صيانة أعطال الهواتف بقطع غيار عالية الجودة وخدمة بتكلفة مناسبة، وبنقولك التكلفة قبل التنفيذ."
          items={by('service')}
        />
        <Section
          id="accessories"
          kicker="الإكسسوارات"
          title="كل اللي موبايلك محتاجه"
          sub="كفرات واسكرينات وشواحن وكابلات تحمي موبايلك وتخليه يعيش أطول."
          items={by('accessory')}
        />
        <Section
          id="phones"
          kicker="تليفونات للبيع"
          title="عايز تليفون جديد؟"
          sub="تليفونات متاحة للبيع بحالة ممتازة وأسعار على قد الإيد — اسأل عن المتاح دلوقتي."
          items={by('phone')}
        />

        <section className="cta" id="contact">
          <div className="container cta-in">
            <h2>موبايلك عطلان؟ متسيبوش كده.</h2>
            <p>{OWNER_NAME} · 📍 {SHOP_ADDRESS}. ابعت نوع الموبايل والعطل، وهنرد عليك بالحل والتكلفة قبل ما نبدأ.</p>
            <ContactButtons className="contact-buttons-center" />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-in">
          <img src={LOGO_DATA_URI} alt="عطلان فون" />
          <p>عطلان فون | Atlan Phone — {OWNER_NAME}</p>
          <p>📍 {SHOP_ADDRESS}</p>
          <p className="muted">صيانة أعطال الهواتف وقطع غيار عالية الجودة وخدمة بتكلفة مناسبة، وإكسسوارات وتليفونات للبيع.</p>
          <ContactButtons className="contact-buttons-center contact-buttons-footer" />
          <p className="muted">موبايلك عطلان؟ هنرجعهولك شغال. <a href="#admin">لوحة التحكم</a></p>
        </div>
      </footer>
    </>
  );
}
