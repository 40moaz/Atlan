import { useEffect, useMemo, useState } from 'react';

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


const Icon=({d,size=20})=>(<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>);
const ICONS={phone:'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.08 4.18 2 2 0 0 1 4.06 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z',chat:'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z',pin:'M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',check:'M20 6 9 17l-5-5',shield:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',zap:'M13 2 3 14h9l-1 8 10-12h-9l1-8z',tool:'M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7z',arrow:'M19 12H5 M12 19l-7-7 7-7',star:'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'};
function Logo({className='',tone='navy'}){
 return <svg className={`logo-svg logo-${tone} ${className}`} viewBox="0 0 400 144" role="img" aria-label="عطلان فون | Atlan Phone" xmlns="http://www.w3.org/2000/svg">
  <title>عطلان فون | Atlan Phone</title>
  {/* إطار الموبايل المفتوح من أسفل، مدمج فوق حرف العين زي الصورة الأصلية */}
  <path className="logo-main-stroke" d="M309 82 L315 25 Q317 7 336 7 L365 7 Q384 7 383 27 L379 82 L366 70 L369 29 Q369 20 360 20 L337 20 Q328 20 327 30 L323 72 Z" fillRule="evenodd"/>
  <path className="logo-notch" d="M341 15.5 h13"/>
  {/* الكلمة العربية نفسها هي جسم اللوجو */}
  <text className="logo-arabic" x="174" y="82" textAnchor="middle" direction="rtl">عطلان فون</text>
  {/* القوس البرتقالي تحت العين */}
  <path className="logo-accent-fill" d="M252 99 C292 108 333 96 363 66 L374 77 C340 113 292 124 252 99 Z"/>
  {/* المفك البرتقالي وسنه الكحلي */}
  <g transform="rotate(42 342 58)">
    <rect className="logo-accent-fill" x="334" y="34" width="16" height="42" rx="8"/>
    <path className="logo-screwdriver-grooves" d="M339 43 v24 M345 43 v24"/>
    <path className="logo-main-stroke" d="M342 76 L342 104 L338 114 L346 114 L342 104"/>
  </g>
  {/* الاسم الإنجليزي وخطاه الجانبيان */}
  <path className="logo-rule logo-rule-main" d="M24 128 H104"/>
  <path className="logo-rule logo-rule-accent" d="M296 128 H376"/>
  <text className="logo-english" x="200" y="136" textAnchor="middle" direction="ltr"><tspan className="logo-main-fill">Atlan</tspan><tspan dx="10" className="logo-accent-fill">Phone</tspan></text>
 </svg>;
}
function ContactButtons({className='',message='السلام عليكم، عايز أستفسر عن صيانة موبايلي'}){
 return <div className={`contact-buttons ${className}`}>{PHONES.map(phone=><span className="contact-pair" key={phone.local}>
 <a className="btn btn-contact" href={`tel:+${phone.international}`}><Icon d={ICONS.phone} size={17}/><span className="phone-number" dir="ltr">{phone.local}</span></a>
 <a className="btn btn-contact btn-whatsapp" href={waLink(message,phone.local===PHONES[0].local?WHATSAPP:phone.international)} target="_blank" rel="noreferrer"><Icon d={ICONS.chat} size={17}/>واتساب</a>
 </span>)}</div>;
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


function Card({item,index}){
 const glyph=item.type==='service'?ICONS.tool:item.type==='accessory'?ICONS.zap:ICONS.phone;
 return <article className="card reveal" style={{'--delay':`${(index%4)*70}ms`}}>
  <div className="card-media">{item.image?<img src={item.image} alt={item.title} loading="lazy"/>:<div className="card-art"><span className="art-ring"/><span className="art-icon"><Icon d={glyph} size={42}/></span><span className="art-line"/></div>}
  {item.badge&&<span className="badge">{item.badge}</span>}<span className="card-type">{TYPE_LABELS[item.type]}</span></div>
  <div className="card-body"><h3>{item.title}</h3><p>{item.description}</p>
  <div className="card-foot"><strong className="price">{item.price!=null?<>{Number(item.price).toLocaleString('ar-EG')}<small> جنيه</small></>:'اسأل عن السعر'}</strong>
  <a className="card-link" href={waLink(`السلام عليكم، عايز أستفسر عن: ${item.title}`)} target="_blank" rel="noreferrer">اطلب دلوقتي <Icon d={ICONS.arrow} size={17}/></a></div></div>
 </article>;
}
function Section({id,kicker,title,sub,items,tone=''}){
 if(!items.length)return null;
 return <section className={`section ${tone}`} id={id}><div className="container">
 <div className="section-head reveal"><div><p className="kicker"><span/>{kicker}</p><h2>{title}</h2></div><p className="section-sub">{sub}</p></div>
 <div className="grid">{items.map((item,i)=><Card key={item._id} item={item} index={i}/>)}</div>
 </div></section>;
}
function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem('atlan-admin-token') || '');
  const [password, setPassword] = useState('');
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ type: 'service', title: '', description: '', price: '', image: '', badge: '', active: true, sort: 0 });
  const [editingId, setEditingId] = useState(null);
  const [settings, setSettings] = useState(null);
  const [savingSection, setSavingSection] = useState('');

  const headers = useMemo(
    () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }),
    [token]
  );

  async function load() {
    const [itemsRes, settingsRes] = await Promise.all([
      fetch('/api/admin/items', { headers }),
      fetch('/api/admin/settings', { headers }),
    ]);
    if (!itemsRes.ok) throw new Error((await itemsRes.json()).error || 'حصلت مشكلة');
    setItems(await itemsRes.json());
    if (settingsRes.ok) setSettings(await settingsRes.json());
  }

  async function toggleSection(key, value) {
    if (!settings || savingSection) return;
    const previous = settings;
    setSettings({ ...settings, [key]: value });
    setSavingSection(key);
    setError('');
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers,
        body: JSON.stringify({ [key]: value }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'معرفناش نحفظ الإعداد');
      setSettings(await res.json());
    } catch (e) {
      setSettings(previous);
      setError(e.message);
    } finally {
      setSavingSection('');
    }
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

      <section className="admin-form section-toggles">
        <h2>أقسام الموقع</h2>
        <p className="muted">اقفل أي قسم وهيختفي من الموقع كله: النافبار والصفحة والفوتر وكل الروابط. افتحه تاني هيرجع زي ما كان.</p>
        {[
          ['accessoriesEnabled', 'قسم الإكسسوارات'],
          ['phonesEnabled', 'قسم تليفونات للبيع'],
        ].map(([key, label]) => (
          <div className="toggle-row" key={key}>
            <div>
              <strong>{label}</strong>
              <span className="muted">{!settings ? 'جاري التحميل…' : settings[key] ? 'ظاهر في الموقع' : 'مخفي من الموقع كله'}</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={!!settings?.[key]}
              aria-label={label}
              className={`toggle-switch ${settings?.[key] ? 'on' : ''}`}
              disabled={!settings || savingSection === key}
              onClick={() => toggleSection(key, !settings[key])}
            >
              <span />
            </button>
          </div>
        ))}
        {error && <p className="error">{error}</p>}
      </section>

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
  const [settings, setSettings] = useState(null); // null = لسه بنحمل، عشان القسم المقفول ميظهرش لحظة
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
    fetch('/api/settings')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => setSettings({
        accessoriesEnabled: data.accessoriesEnabled !== false,
        phonesEnabled: data.phonesEnabled !== false,
      }))
      .catch(() => setSettings({ accessoriesEnabled: true, phonesEnabled: true }));
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items, route, settings]);

  if (route.startsWith('#admin')) return <Admin />;

  const by = (type) => items.filter((i) => i.type === type);
  const showAccessories = settings?.accessoriesEnabled === true;
  const showPhones = settings?.phonesEnabled === true;
  const marqueeItems = [
    'تغيير شاشات', 'بطاريات', 'سوكت شحن', 'أعطال بوردة',
    ...(showAccessories ? ['إكسسوارات'] : []),
    ...(showPhones ? ['تليفونات للبيع'] : []),
    'قطع غيار عالية الجودة',
  ];

  return (
    <>
      <header className="header">
        <div className="container header-in">
          <a className="brand" href="#/" aria-label="عطلان فون | Atlan Phone"><Logo className="logo-navbar"/></a>
          <nav><a href="#services">الصيانة</a>{showAccessories&&<a href="#accessories">الإكسسوارات</a>}{showPhones&&<a href="#phones">تليفونات للبيع</a>}<a href="#why">ليه إحنا؟</a><a href="#contact">تواصل</a></nav>
          <div className="header-actions">
            <a className="header-phone" href={`tel:+${PHONES[0].international}`}><Icon d={ICONS.phone} size={16}/><span dir="ltr">{PHONES[0].local}</span></a>
            <a className="btn btn-small" href={waLink('السلام عليكم، موبايلي عطلان وعايز أصلحه')} target="_blank" rel="noreferrer">صلّح موبايلك</a>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-glow glow-a"/><div className="hero-glow glow-b"/><div className="hero-grid-bg"/>
          <div className="container hero-in">
            <div className="hero-copy">
              <p className="hero-pill"><span className="pulse-dot"/>{OWNER_NAME} · {SHOP_ADDRESS}</p>
              <h1>موبايلك عطلان؟<span>هنرجعهولك شغال.</span></h1>
              <p className="hero-sub">شاشة مكسورة، بطارية ميتة، شحن بيقطع، أو موبايل مش بيفتح أصلًا — صيانة أعطال الهواتف بقطع غيار عالية الجودة، وبتكلفة مناسبة تعرفها قبل ما نبدأ.</p>
              <div className="hero-cta">
                <a className="btn btn-big" href={waLink('السلام عليكم، موبايلي عطلان وعايز أصلحه')} target="_blank" rel="noreferrer"><Icon d={ICONS.chat}/> ابعت العطل واتساب</a>
                <a className="btn btn-big btn-glass" href="#services">اكتشف خدماتنا</a>
              </div>
              <div className="hero-trust">
                <span><Icon d={ICONS.shield} size={18}/> قطع غيار عالية الجودة</span>
                <span><Icon d={ICONS.check} size={18}/> السعر قبل التنفيذ</span>
                <span><Icon d={ICONS.zap} size={18}/> خدمة بتكلفة مناسبة</span>
              </div>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="phone-mock">
                <div className="phone-notch"/>
                <div className="phone-logo"><Logo className="logo-hero"/></div>
                <div className="phone-status"><span className="pulse-dot"/> جاهزين نستلم موبايلك</div>
                <div className="phone-bar"><i style={{width:'92%'}}/></div>
                <p>تشخيص · صيانة · اختبار قبل التسليم</p>
              </div>
              <div className="float-card fc-a"><Icon d={ICONS.tool}/><div><strong>صيانة أعطال</strong><small>شاشات · بطاريات · بوردة</small></div></div>
              <div className="float-card fc-b"><Icon d={ICONS.shield}/><div><strong>قطع غيار</strong><small>عالية الجودة</small></div></div>
            </div>
          </div>
          <div className="marquee" aria-hidden="true"><div className="marquee-track">{Array.from({length:2}).map((_,k)=><span key={k}>{marqueeItems.join(' ✦ ')} ✦&nbsp;</span>)}</div></div>
        </section>

        <section className="steps"><div className="container">
          <div className="steps-grid">
            {[['01','ابعت العطل','نوع موبايلك والمشكلة في رسالة واتساب واحدة.'],['02','اعرف الحل والسعر','نرد عليك بالتشخيص والتكلفة قبل أي تنفيذ.'],['03','استلم موبايلك شغال','بعد الصيانة والاختبار، جاهز يرجع لحياتك.']].map(([n,t,d])=>(
              <article className="step reveal" key={n}><span className="step-num">{n}</span><h3>{t}</h3><p>{d}</p></article>))}
          </div>
        </div></section>

        <Section id="services" kicker="خدمات الصيانة" title="أي عطل… له حل عندنا" sub="من الشاشة المكسورة لأعطال البوردة، بنشخص صح ونصلح بقطع غيار عالية الجودة — وبنقولك التكلفة قبل ما نبدأ." items={by('service')} />
        {showAccessories&&<Section id="accessories" kicker="الإكسسوارات" title="حماية وشياكة لموبايلك" sub="كفرات واسكرينات وشواحن وكابلات تخلي موبايلك يعيش أطول ويبان أحلى." items={by('accessory')} tone="section-alt" />}
        {showPhones&&<Section id="phones" kicker="تليفونات للبيع" title="جاهز لتليفون جديد؟" sub="تليفونات متاحة للبيع بحالة ممتازة وأسعار على قد الإيد — اسأل عن المتاح دلوقتي." items={by('phone')} />}

        <section className="why" id="why"><div className="container why-in">
          <div className="reveal">
            <p className="kicker light"><span/>ليه عطلان فون؟</p>
            <h2>صيانة تثق فيها،<br/>من غير مفاجآت.</h2>
            <p className="why-sub">إحنا عارفين إن موبايلك مش مجرد جهاز — ده شغلك وصورك وحياتك. عشان كده بنشتغل بشفافية من أول رسالة لحد التسليم.</p>
            <a className="btn btn-big" href={waLink('السلام عليكم، عايز أستفسر عن صيانة موبايلي')} target="_blank" rel="noreferrer">كلمنا دلوقتي <Icon d={ICONS.arrow}/></a>
          </div>
          <div className="why-cards">
            {[[ICONS.shield,'قطع غيار عالية الجودة','بنختار قطع تعيش معاك، مش حل مؤقت يبوظ بعد أسبوع.'],[ICONS.check,'شفافية في السعر','تعرف الحل والتكلفة قبل التنفيذ، ومفيش إضافات مفاجئة.'],[ICONS.zap,'تكلفة مناسبة','خدمة محترفة بسعر عادل، من غير ما تدفع زيادة.'],[ICONS.pin,'في قلب وسط البلد',`${SHOP_ADDRESS} — سهل توصله من أي حتة.`]].map(([d,t,desc],i)=>(
              <article className="why-card reveal" style={{'--delay':`${i*70}ms`}} key={t}><span className="why-icon"><Icon d={d} size={24}/></span><h3>{t}</h3><p>{desc}</p></article>))}
          </div>
        </div></section>

        <section className="cta" id="contact"><div className="container"><div className="cta-box reveal">
          <Logo className="logo-cta"/>
          <h2>موبايلك عطلان؟ متسيبوش كده.</h2>
          <p>{OWNER_NAME} · {SHOP_ADDRESS}. ابعت نوع الموبايل والعطل، وهنرد عليك بالحل والتكلفة قبل ما نبدأ.</p>
          <ContactButtons className="contact-buttons-center" />
        </div></div></section>
      </main>

      <footer className="footer"><div className="container footer-grid">
        <div className="footer-brand"><Logo className="logo-footer" tone="light"/><p>عطلان فون | Atlan Phone</p><span>{OWNER_NAME}</span></div>
        <div><h4>خدماتنا</h4><a href="#services">صيانة أعطال الهواتف</a>{showAccessories&&<a href="#accessories">إكسسوارات</a>}{showPhones&&<a href="#phones">تليفونات للبيع</a>}</div>
        <div><h4>تواصل معانا</h4><p className="footer-line"><Icon d={ICONS.pin} size={17}/>{SHOP_ADDRESS}</p>{PHONES.map(p=><a key={p.local} href={`tel:+${p.international}`}><span dir="ltr">{p.local}</span></a>)}</div>
        <div><h4>ابدأ دلوقتي</h4><p>ابعت العطل واتساب وخد الحل والسعر.</p><a className="btn btn-small" href={waLink('السلام عليكم، موبايلي عطلان وعايز أصلحه')} target="_blank" rel="noreferrer">ابعت واتساب</a></div>
      </div>
      <div className="container footer-bottom"><span>© عطلان فون — موبايلك عطلان؟ هنرجعهولك شغال.</span><a href="#admin">لوحة التحكم</a></div>
      </footer>

      <div className="mobile-cta">
        <a href={`tel:+${PHONES[0].international}`}><Icon d={ICONS.phone} size={18}/> اتصال</a>
        <a className="mobile-wa" href={waLink('السلام عليكم، موبايلي عطلان وعايز أصلحه')} target="_blank" rel="noreferrer"><Icon d={ICONS.chat} size={18}/> واتساب</a>
      </div>
    </>
  );
}
