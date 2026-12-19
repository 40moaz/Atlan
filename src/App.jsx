import { useEffect, useMemo, useRef, useState } from 'react';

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
const ICONS={phone:'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.08 4.18 2 2 0 0 1 4.06 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z',chat:'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z',pin:'M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',check:'M20 6 9 17l-5-5',shield:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',zap:'M13 2 3 14h9l-1 8 10-12h-9l1-8z',tool:'M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7z',arrow:'M19 12H5 M12 19l-7-7 7-7',star:'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',search:'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3',plus:'M12 5v14 M5 12h14',eye:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',eyeOff:'M9.9 4.24A9.5 9.5 0 0 1 12 4c6.5 0 10 8 10 8a13.2 13.2 0 0 1-1.67 2.68 M6.61 6.61A13.5 13.5 0 0 0 2 12s3.5 8 10 8a9.7 9.7 0 0 0 5.39-1.61 M2 2l20 20 M9.88 9.88a3 3 0 1 0 4.24 4.24',lock:'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4',logout:'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',edit:'M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z',trash:'M3 6h18 M8 6V4h8v2 M19 6l-1 14H6L5 6 M10 11v6 M14 11v6',x:'M18 6 6 18 M6 6l12 12',layers:'M12 2 2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5',image:'M4 5h16v14H4z M4 16l5-5 3 3 3-3 5 5 M9 9h.01',upload:'M12 16V4 M7 9l5-5 5 5 M5 20h14'};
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


function Card({item,index,reveal=true}){
 const glyph=item.type==='service'?ICONS.tool:item.type==='accessory'?ICONS.zap:ICONS.phone;
 return <article className={`card ${reveal?'reveal in':''}`} style={{'--delay':`${(index%4)*70}ms`}}>
  <div className="card-media">{item.image?<img src={item.image} alt={item.title} loading="lazy"/>:<div className="card-art"><span className="art-ring"/><span className="art-icon"><Icon d={glyph} size={42}/></span><span className="art-line"/></div>}
  {item.badge&&<span className="badge">{item.badge}</span>}<span className="card-type">{TYPE_LABELS[item.type]}</span></div>
  <div className="card-body"><h3>{item.title}</h3><p>{item.description}</p>
  <div className="card-foot"><strong className="price">{item.price!=null?<>{Number(item.price).toLocaleString('ar-EG')}<small> جنيه</small></>:'اسأل عن السعر'}</strong>
  <a className="card-link" href={waLink(`السلام عليكم، عايز أستفسر عن: ${item.title}`)} target="_blank" rel="noreferrer">اطلب دلوقتي <Icon d={ICONS.arrow} size={17}/></a></div></div>
 </article>;
}
function Section({id,kicker,title,sub,items,tone='',allHref,allLabel}){
 if(!items.length)return null;
 return <section className={`section ${tone}`} id={id}><div className="container">
 <div className="section-head reveal"><div><p className="kicker"><span/>{kicker}</p><h2>{title}</h2></div><p className="section-sub">{sub}</p></div>
 <div className="grid">{items.slice(0,4).map((item,i)=><Card key={item._id} item={item} index={i}/>)}</div>
 {allHref&&<div className="section-more reveal"><a className="btn btn-more" href={allHref}>{allLabel}<span className="more-count">{items.length}</span><Icon d={ICONS.arrow} size={19}/></a></div>}
 </div></section>;
}
const CATEGORIES={
 service:{route:'services',kicker:'خدمات الصيانة',title:'كل خدمات الصيانة',sub:'كل الأعطال والخدمات المتاحة في مكان واحد — دور على خدمتك واطلبها واتساب على طول.',allLabel:'شوف كل الخدمات',search:'دور على خدمة صيانة…'},
 accessory:{route:'accessories',kicker:'الإكسسوارات',title:'كل الإكسسوارات',sub:'كل الكفرات والاسكرينات والشواحن والإكسسوارات المتاحة لموبايلك.',allLabel:'شوف كل الإكسسوارات',search:'دور على إكسسوار…'},
 phone:{route:'phones',kicker:'تليفونات للبيع',title:'كل التليفونات للبيع',sub:'كل التليفونات المتاحة للبيع — قارن واختار واسأل عن المتاح دلوقتي.',allLabel:'شوف كل التليفونات',search:'دور على تليفون…'},
};
function CategoryPage({type,items,enabled,settingsReady,header,footer}){
 const meta=CATEGORIES[type];
 const [query,setQuery]=useState(''); const [filter,setFilter]=useState('all'); const [sort,setSort]=useState('order');
 const visible=useMemo(()=>{
  let list=items.filter(item=>{
   const matchesQuery=`${item.title} ${item.description||''} ${item.badge||''}`.toLowerCase().includes(query.trim().toLowerCase());
   const matchesFilter=filter==='all'||(filter==='priced'&&item.price!=null)||(filter==='badge'&&!!item.badge)||(filter==='image'&&!!item.image);
   return matchesQuery&&matchesFilter;
  });
  if(sort==='price-low')list=[...list].sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));
  if(sort==='price-high')list=[...list].sort((a,b)=>(b.price??-Infinity)-(a.price??-Infinity));
  if(sort==='name')list=[...list].sort((a,b)=>a.title.localeCompare(b.title,'ar'));
  return list;
 },[items,query,filter,sort]);
 return <>{header}<main className="category-page">
  <section className="category-hero"><div className="hero-glow glow-a"/><div className="hero-glow glow-b"/><div className="hero-grid-bg"/>
   <div className="container category-hero-in">
    <a className="category-back" href="#/"><Icon d={ICONS.arrow} size={19}/> رجوع للرئيسية</a>
    <p className="kicker light"><span/>{meta.kicker}</p><h1>{meta.title}</h1><p>{meta.sub}</p>
    <div className="category-meta"><span><strong>{items.length}</strong> عنصر متاح</span><span>{SHOP_ADDRESS}</span></div>
   </div></section>
  <section className="category-body"><div className="container">
   {!settingsReady?<div className="category-empty"><span className="spinner dark"/><h2>جاري تحميل القسم…</h2></div>
   :!enabled?<div className="category-empty"><span className="category-empty-icon"><Icon d={ICONS.eyeOff} size={30}/></span><h2>القسم ده مش متاح دلوقتي</h2><p>ارجع للرئيسية وشوف باقي خدماتنا، أو كلمنا واتساب واسألنا عن اللي محتاجه.</p><a className="btn" href="#/">رجوع للرئيسية</a></div>
   :<><div className="category-tools">
      <label className="category-search"><Icon d={ICONS.search} size={21}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={meta.search}/>{query&&<button type="button" onClick={()=>setQuery('')} aria-label="مسح البحث"><Icon d={ICONS.x} size={18}/></button>}</label>
      <label className="category-sort"><span>الترتيب</span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="order">الأقرب لطلبك</option><option value="price-low">السعر: من الأقل</option><option value="price-high">السعر: من الأعلى</option><option value="name">الاسم</option></select></label>
     </div>
     <div className="category-filters" role="tablist" aria-label="فلترة العناصر">
      {[['all','الكل'],['priced','بسعر واضح'],['badge','عروض ومميز'],['image','بصور']].map(([value,label])=><button key={value} role="tab" aria-selected={filter===value} className={filter===value?'selected':''} onClick={()=>setFilter(value)}>{label}</button>)}
      <span className="category-result">{visible.length} نتيجة</span>
     </div>
     {visible.length?<div className="grid category-grid">{visible.map((item,i)=><Card key={item._id} item={item} index={i} reveal={false}/>)}</div>
     :<div className="category-empty"><span className="category-empty-icon"><Icon d={ICONS.search} size={30}/></span><h2>ملقيناش حاجة مطابقة</h2><p>جرب كلمة تانية أو امسح الفلترة، ولو محتاج حاجة معينة كلمنا واتساب.</p><div className="category-empty-actions"><button className="btn admin-secondary" onClick={()=>{setQuery('');setFilter('all');}}>مسح البحث والفلترة</button><a className="btn" href={waLink(`السلام عليكم، بدور على حاجة في قسم ${meta.kicker}`)} target="_blank" rel="noreferrer">اسأل واتساب</a></div></div>}
    </>}
  </div></section>
 </main>{footer}</>;
}

const MAX_SOURCE_IMAGE_BYTES=15*1024*1024;
const MAX_STORED_IMAGE_BYTES=350*1024;
const formatBytes=(bytes)=>bytes<1024?`${bytes} بايت`:bytes<1024*1024?`${Math.round(bytes/1024)} كيلوبايت`:`${(bytes/1024/1024).toFixed(1)} ميجا`;
async function decodeImage(file){
  if('createImageBitmap' in window){
    try{return await createImageBitmap(file,{imageOrientation:'from-image'});}catch{/* جرّب الطريقة التانية */}
  }
  const url=URL.createObjectURL(file);
  try{
    return await new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>resolve(img);
      img.onerror=()=>reject(new Error('معرفناش نقرأ الصورة دي، جرّب JPG أو PNG أو WebP'));
      img.src=url;
    });
  }finally{URL.revokeObjectURL(url);}
}
async function compressImage(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('اختار صورة JPG أو PNG أو WebP بس');
  if(file.size>MAX_SOURCE_IMAGE_BYTES) throw new Error(`الصورة كبيرة أوي (${formatBytes(file.size)})، الحد الأقصى قبل الضغط 15 ميجا`);
  const source=await decodeImage(file);
  const sourceWidth=source.naturalWidth||source.width;
  const sourceHeight=source.naturalHeight||source.height;
  if(!sourceWidth||!sourceHeight) throw new Error('معرفناش نقرأ أبعاد الصورة، جرّب صورة تانية');
  let maxSide=1200;
  let quality=.82;
  let blob=null;
  for(let attempt=0;attempt<10;attempt++){
    const scale=Math.min(1,maxSide/Math.max(sourceWidth,sourceHeight));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(sourceWidth*scale));
    canvas.height=Math.max(1,Math.round(sourceHeight*scale));
    const ctx=canvas.getContext('2d');
    if(!ctx) throw new Error('المتصفح معرفش يجهز الصورة، جرّب متصفح تاني');
    ctx.drawImage(source,0,0,canvas.width,canvas.height);
    blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));
    if(!blob) throw new Error('معرفناش نضغط الصورة، جرّب صورة تانية');
    if(blob.size<=MAX_STORED_IMAGE_BYTES) break;
    if(quality>.48) quality-=.09;
    else {maxSide=Math.round(maxSide*.78);quality=.72;}
  }
  source.close?.();
  if(!blob||blob.size>MAX_STORED_IMAGE_BYTES) throw new Error('الصورة لسه كبيرة بعد الضغط، اختار صورة أصغر');
  const dataUrl=await new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(new Error('معرفناش نقرأ الصورة بعد ضغطها'));
    reader.readAsDataURL(blob);
  });
  return {dataUrl,size:blob.size,width:Math.min(sourceWidth,1200),name:file.name};
}

const EMPTY_FORM={type:'service',title:'',description:'',price:'',image:'',badge:'',active:true,sort:0};
function Admin(){
 const [token,setToken]=useState(()=>sessionStorage.getItem('atlan-admin-token')||'');
 const [password,setPassword]=useState(''); const [showPass,setShowPass]=useState(false);
 const [items,setItems]=useState([]); const [settings,setSettings]=useState(null);
 const [error,setError]=useState(''); const [notice,setNotice]=useState('');
 const [form,setForm]=useState(EMPTY_FORM); const [editingId,setEditingId]=useState(null);
 const [loading,setLoading]=useState(false); const [loginLoading,setLoginLoading]=useState(false);
 const [submitting,setSubmitting]=useState(false); const [savingSection,setSavingSection]=useState('');
 const [busyId,setBusyId]=useState(''); const [query,setQuery]=useState(''); const [filter,setFilter]=useState('all');
 const [deleteItem,setDeleteItem]=useState(null);
 const [pendingImage,setPendingImage]=useState(null); const [imageProcessing,setImageProcessing]=useState(false); const [imageError,setImageError]=useState(''); const imageInputRef=useRef(null);
 const headers=useMemo(()=>({'Content-Type':'application/json',Authorization:`Bearer ${token}`}),[token]);
 const say=(msg)=>{setNotice(msg);window.clearTimeout(window.__atlanNotice);window.__atlanNotice=window.setTimeout(()=>setNotice(''),3200);};
 const logout=()=>{sessionStorage.removeItem('atlan-admin-token');setToken('');setItems([]);setSettings(null);};
 async function load(showLoader=true){
   if(showLoader)setLoading(true);
   try{
     const [a,b]=await Promise.all([fetch('/api/admin/items',{headers}),fetch('/api/admin/settings',{headers})]);
     if(a.status===401){logout();throw new Error('انتهت الجلسة، سجل دخول تاني');}
     if(!a.ok)throw new Error((await a.json()).error||'حصلت مشكلة في تحميل العناصر');
     setItems(await a.json()); if(b.ok)setSettings(await b.json());
   }finally{if(showLoader)setLoading(false);}
 }
 useEffect(()=>{if(token)load().catch(e=>setError(e.message));},[token]);
 async function login(e){e.preventDefault();setError('');setLoginLoading(true);
   try{const res=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});
   const data=await res.json(); if(!res.ok)throw new Error(data.error||'معرفناش نسجل دخول');
   sessionStorage.setItem('atlan-admin-token',data.token);setPassword('');setToken(data.token);}
   catch(err){setError(err.message);}finally{setLoginLoading(false);}}
 async function toggleSection(key,value){if(!settings||savingSection)return;const prev=settings;setSettings({...settings,[key]:value});setSavingSection(key);setError('');
   try{const res=await fetch('/api/admin/settings',{method:'PUT',headers,body:JSON.stringify({[key]:value})});
   if(!res.ok)throw new Error((await res.json()).error||'معرفناش نحفظ الإعداد');
   setSettings(await res.json());say(value?'القسم بقى ظاهر في الموقع':'القسم اتخفى من الموقع كله');}
   catch(e){setSettings(prev);setError(e.message);}finally{setSavingSection('');}}
 const resetForm=()=>{setForm(EMPTY_FORM);setEditingId(null);setPendingImage(null);setImageError('');if(imageInputRef.current)imageInputRef.current.value='';};
 async function chooseImage(file){
   if(!file)return;
   setImageError('');setImageProcessing(true);
   try{
     const image=await compressImage(file);
     setPendingImage(image);
     say(`الصورة جاهزة بعد الضغط (${formatBytes(image.size)})`);
   }catch(e){setImageError(e.message||'معرفناش نجهز الصورة');}
   finally{setImageProcessing(false);if(imageInputRef.current)imageInputRef.current.value='';}
 }
 function removeImage(){setPendingImage(null);setImageError('');setForm(current=>({...current,image:''}));if(imageInputRef.current)imageInputRef.current.value='';}
 async function submit(e){e.preventDefault();if(submitting)return;setError('');setSubmitting(true);
   try{let payload=form;
   if(pendingImage){
     const uploadRes=await fetch('/api/admin/images',{method:'POST',headers,body:JSON.stringify({dataUrl:pendingImage.dataUrl})});
     const uploadData=await uploadRes.json().catch(()=>({}));
     if(!uploadRes.ok)throw new Error(uploadData.error||'معرفناش نرفع الصورة');
     payload={...form,image:uploadData.url};
   }
   const res=await fetch(editingId?`/api/admin/items/${editingId}`:'/api/admin/items',{method:editingId?'PUT':'POST',headers,body:JSON.stringify(payload)});
   if(!res.ok)throw new Error((await res.json()).error||'حصلت مشكلة');
   say(editingId?'اتحفظ التعديل بنجاح':'اتضاف العنصر بنجاح');resetForm();await load(false);}
   catch(err){setError(err.message);}finally{setSubmitting(false);}}
 async function remove(){if(!deleteItem)return;setBusyId(deleteItem._id);setError('');
   try{const res=await fetch(`/api/admin/items/${deleteItem._id}`,{method:'DELETE',headers});
   if(!res.ok)throw new Error((await res.json()).error||'معرفناش نحذف العنصر');
   if(editingId===deleteItem._id)resetForm();setDeleteItem(null);say('اتحذف العنصر');await load(false);}
   catch(e){setError(e.message);}finally{setBusyId('');}}
 const startEdit=(item)=>{setEditingId(item._id);setForm({...EMPTY_FORM,...item,price:item.price??''});setPendingImage(null);setImageError('');if(imageInputRef.current)imageInputRef.current.value='';setError('');
   document.getElementById('admin-form-card')?.scrollIntoView({behavior:'smooth',block:'start'});};
 const counts=useMemo(()=>({all:items.length,service:items.filter(i=>i.type==='service').length,accessory:items.filter(i=>i.type==='accessory').length,phone:items.filter(i=>i.type==='phone').length,hidden:items.filter(i=>!i.active).length}),[items]);
 const visible=useMemo(()=>items.filter(i=>(filter==='all'||i.type===filter)&&(`${i.title} ${i.description||''} ${i.badge||''}`.includes(query.trim()))),[items,filter,query]);

 if(!token)return <main className="admin-login">
   <div className="admin-login-bg" aria-hidden="true"><i/><i/></div>
   <section className="admin-login-card">
     <a className="admin-back" href="#/"><Icon d={ICONS.arrow} size={18}/> رجوع للموقع</a>
     <div className="admin-login-logo"><Logo/></div>
     <p className="admin-eyebrow"><Icon d={ICONS.lock} size={16}/> منطقة الإدارة</p>
     <h1>أهلًا بيك في لوحة التحكم</h1>
     <p className="admin-login-sub">عدّل الخدمات والمنتجات وأقسام الموقع من موبايلك في ثواني.</p>
     <form onSubmit={login} className="admin-login-form">
       <label>كلمة مرور الأدمن
         <span className="password-field">
           <input type={showPass?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password" placeholder="••••••••" dir="ltr"/>
           <button type="button" onClick={()=>setShowPass(!showPass)} aria-label={showPass?'إخفاء كلمة المرور':'إظهار كلمة المرور'}><Icon d={showPass?ICONS.eyeOff:ICONS.eye} size={21}/></button>
         </span>
       </label>
       {error&&<p className="admin-alert error" role="alert">{error}</p>}
       <button className="btn admin-primary" type="submit" disabled={loginLoading||!password}>{loginLoading?<><span className="spinner"/> جاري الدخول…</>:<><Icon d={ICONS.lock} size={19}/> دخول لوحة التحكم</>}</button>
     </form>
     <div className="admin-login-points"><span><Icon d={ICONS.check} size={16}/> تعديل فوري</span><span><Icon d={ICONS.zap} size={16}/> سريع على الموبايل</span><span><Icon d={ICONS.shield} size={16}/> جلسة محمية</span></div>
   </section>
 </main>;

 return <main className="admin-shell">
  <header className="admin-topbar"><div className="admin-topbar-in">
    <a href="#/" className="admin-brand" aria-label="عطلان فون"><Logo/></a>
    <div className="admin-top-actions">
      <a className="admin-icon-btn" href="#/" aria-label="عرض الموقع"><Icon d={ICONS.eye} size={20}/><span>الموقع</span></a>
      <button className="admin-icon-btn danger-soft" onClick={logout}><Icon d={ICONS.logout} size={20}/><span>خروج</span></button>
    </div>
  </div></header>

  <div className="admin-wrap">
    <section className="admin-hero">
      <div><p className="admin-eyebrow light"><span className="pulse-dot"/> لوحة تحكم عطلان فون</p>
      <h1>كل الموقع تحت إيدك.</h1><p>ضيف وعدّل واخفي الخدمات والمنتجات، وتحكم في أقسام الموقع من مكان واحد.</p></div>
      <div className="admin-stats">
        <div><strong>{counts.all}</strong><span>كل العناصر</span></div>
        <div><strong>{counts.service}</strong><span>خدمات</span></div>
        <div><strong>{counts.accessory+counts.phone}</strong><span>منتجات</span></div>
        <div><strong>{counts.hidden}</strong><span>مخفي</span></div>
      </div>
    </section>

    {error&&<p className="admin-alert error" role="alert">{error}<button onClick={()=>setError('')} aria-label="إغلاق"><Icon d={ICONS.x} size={17}/></button></p>}

    <section className="admin-card">
      <div className="admin-card-head"><span className="admin-card-icon"><Icon d={ICONS.layers} size={22}/></span>
      <div><h2>أقسام الموقع</h2><p>اقفل القسم وهيختفي من النافبار والصفحة والفوتر وكل الروابط.</p></div></div>
      <div className="toggle-grid">
      {[['accessoriesEnabled','قسم الإكسسوارات','جرابات واسكرينات وشواحن'],['phonesEnabled','قسم تليفونات للبيع','التليفونات المعروضة للبيع']].map(([key,label,desc])=>(
        <div className={`toggle-card ${settings?.[key]?'is-on':''}`} key={key}>
          <div><strong>{label}</strong><small>{desc}</small>
          <span className={`status-pill ${settings?.[key]?'on':''}`}>{!settings?'جاري التحميل…':savingSection===key?'جاري الحفظ…':settings[key]?'ظاهر في الموقع':'مخفي من الموقع كله'}</span></div>
          <button type="button" role="switch" aria-checked={!!settings?.[key]} aria-label={label}
            className={`toggle-switch ${settings?.[key]?'on':''}`} disabled={!settings||!!savingSection}
            onClick={()=>toggleSection(key,!settings[key])}><span/></button>
        </div>))}
      </div>
    </section>

    <section className="admin-card" id="admin-form-card">
      <div className="admin-card-head"><span className="admin-card-icon orange"><Icon d={editingId?ICONS.edit:ICONS.plus} size={22}/></span>
      <div><h2>{editingId?'تعديل العنصر':'إضافة خدمة أو منتج'}</h2><p>{editingId?'غيّر اللي محتاجه واضغط حفظ.':'املأ الاسم والنوع، والباقي اختياري.'}</p></div></div>
      <form className="admin-form" onSubmit={submit}>
        <div className="type-picker" role="radiogroup" aria-label="نوع العنصر">
          {[['service','خدمة صيانة',ICONS.tool],['accessory','إكسسوار',ICONS.zap],['phone','تليفون للبيع',ICONS.phone]].map(([value,label,icon])=>(
          <button type="button" key={value} role="radio" aria-checked={form.type===value}
            className={form.type===value?'selected':''} onClick={()=>setForm({...form,type:value})}>
            <Icon d={icon} size={21}/><span>{label}</span></button>))}
        </div>
        <label className="field field-wide">الاسم *
          <input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required placeholder="مثال: تغيير شاشة آيفون 13"/></label>
        <label className="field field-wide">الوصف
          <textarea rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="اكتب وصف قصير يشد الزبون…"/></label>
        <label className="field">السعر بالجنيه
          <input type="number" min="0" inputMode="numeric" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} placeholder="فاضي = اسأل عن السعر"/></label>
        <label className="field">شارة
          <input value={form.badge} onChange={e=>setForm({...form,badge:e.target.value})} placeholder="مثال: الأكثر طلبًا"/></label>
        <div className="field field-wide image-field">
          <span>صورة العنصر</span>
          <input ref={imageInputRef} className="image-file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>chooseImage(e.target.files?.[0])}/>
          {(pendingImage||form.image)?<div className="image-preview">
            <img src={pendingImage?.dataUrl||form.image} alt="معاينة صورة العنصر"/>
            <div className="image-preview-info">
              <strong>{pendingImage?'صورة جديدة جاهزة للحفظ':'الصورة الحالية'}</strong>
              <small>{pendingImage?`${pendingImage.name} · ${formatBytes(pendingImage.size)} بعد الضغط`:'تقدر تغيّرها أو تحذفها'}</small>
              <div className="image-preview-actions">
                <button type="button" className="admin-secondary" onClick={()=>imageInputRef.current?.click()} disabled={imageProcessing}><Icon d={ICONS.upload} size={18}/> تغيير الصورة</button>
                <button type="button" className="image-remove" onClick={removeImage} disabled={imageProcessing}><Icon d={ICONS.trash} size={18}/> حذف</button>
              </div>
            </div>
          </div>:<button type="button" className="image-upload" onClick={()=>imageInputRef.current?.click()} disabled={imageProcessing}>
            {imageProcessing?<><span className="spinner dark"/> جاري تجهيز الصورة…</>:<><span className="image-upload-icon"><Icon d={ICONS.image} size={30}/></span><strong>ارفع صورة من الجهاز</strong><small>JPG أو PNG أو WebP · هنضغطها تلقائيًا لحد 350 كيلوبايت</small></>}
          </button>}
          {imageProcessing&&(pendingImage||form.image)&&<p className="image-status"><span className="spinner dark"/> جاري تجهيز الصورة الجديدة…</p>}
          {imageError&&<p className="image-error" role="alert">{imageError}</p>}
        </div>
        <label className="field">الترتيب
          <input type="number" inputMode="numeric" value={form.sort} onChange={e=>setForm({...form,sort:e.target.value})}/></label>
        <button type="button" className={`visibility-toggle ${form.active?'on':''}`} onClick={()=>setForm({...form,active:!form.active})} aria-pressed={form.active}>
          <span className="mini-switch"><i/></span><span><strong>{form.active?'ظاهر في الموقع':'مخفي من الموقع'}</strong><small>اضغط للتبديل</small></span>
        </button>
        <div className="admin-form-actions">
          <button className="btn admin-primary" type="submit" disabled={submitting||imageProcessing||!form.title.trim()}>
            {submitting?<><span className="spinner"/> جاري الحفظ…</>:editingId?'حفظ التعديل':'إضافة العنصر'}</button>
          {editingId&&<button className="btn admin-secondary" type="button" onClick={resetForm}>إلغاء التعديل</button>}
        </div>
      </form>
    </section>

    <section className="admin-card admin-items-card">
      <div className="admin-card-head"><span className="admin-card-icon"><Icon d={ICONS.layers} size={22}/></span>
      <div><h2>الخدمات والمنتجات</h2><p>{visible.length} من {items.length} عنصر</p></div>
      <button className="admin-refresh" onClick={()=>load().catch(e=>setError(e.message))} disabled={loading}>{loading?'جاري التحميل…':'تحديث'}</button></div>

      <label className="admin-search"><Icon d={ICONS.search} size={20}/>
        <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="دور باسم الخدمة أو المنتج…"/>
        {query&&<button type="button" onClick={()=>setQuery('')} aria-label="مسح البحث"><Icon d={ICONS.x} size={18}/></button>}
      </label>
      <div className="filter-chips" role="tablist" aria-label="فلترة العناصر">
        {[['all','الكل',counts.all],['service','صيانة',counts.service],['accessory','إكسسوارات',counts.accessory],['phone','تليفونات',counts.phone]].map(([value,label,count])=>(
        <button key={value} role="tab" aria-selected={filter===value} className={filter===value?'selected':''} onClick={()=>setFilter(value)}>{label}<b>{count}</b></button>))}
      </div>

      {loading?<div className="admin-skeletons" aria-label="جاري تحميل العناصر">{[1,2,3].map(i=><div key={i}/>)}</div>
      :visible.length===0?<div className="admin-empty"><span><Icon d={ICONS.search} size={28}/></span>
        <h3>مفيش عناصر هنا</h3><p>{query?'جرب كلمة بحث تانية.':'ضيف أول خدمة أو منتج من الفورم اللي فوق.'}</p>
        {query&&<button className="btn admin-secondary" onClick={()=>setQuery('')}>مسح البحث</button>}</div>
      :<div className="admin-list">{visible.map(item=>(
        <article className={`admin-item ${!item.active?'is-hidden':''} ${editingId===item._id?'is-editing':''}`} key={item._id}>
          <div className="admin-item-media">{item.image?<img src={item.image} alt="" loading="lazy"/>:<Icon d={item.type==='service'?ICONS.tool:item.type==='accessory'?ICONS.zap:ICONS.phone} size={27}/>}</div>
          <div className="admin-item-body">
            <div className="admin-item-title"><h3>{item.title}</h3>{item.badge&&<span className="mini-badge">{item.badge}</span>}</div>
            <p>{item.description||'من غير وصف'}</p>
            <div className="admin-item-meta"><span>{TYPE_LABELS[item.type]}</span>
              <strong>{item.price!=null?`${Number(item.price).toLocaleString('ar-EG')} جنيه`:'اسأل عن السعر'}</strong>
              <span className={`status-pill ${item.active?'on':''}`}>{item.active?'ظاهر':'مخفي'}</span></div>
          </div>
          <div className="admin-item-actions">
            <button className="admin-action edit" onClick={()=>startEdit(item)}><Icon d={ICONS.edit} size={18}/> تعديل</button>
            <button className="admin-action delete" onClick={()=>setDeleteItem(item)} disabled={busyId===item._id}><Icon d={ICONS.trash} size={18}/> حذف</button>
          </div>
        </article>))}</div>}
    </section>
  </div>

  {notice&&<div className="admin-toast" role="status"><Icon d={ICONS.check} size={19}/>{notice}</div>}
  {deleteItem&&<div className="admin-modal-backdrop" role="presentation" onClick={()=>!busyId&&setDeleteItem(null)}>
    <div className="admin-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-title" onClick={e=>e.stopPropagation()}>
      <span className="delete-icon"><Icon d={ICONS.trash} size={26}/></span>
      <h2 id="delete-title">تحذف «{deleteItem.title}»؟</h2><p>العنصر هيتشال من الموقع ومش هتقدر ترجعه.</p>
      <div><button className="btn admin-secondary" onClick={()=>setDeleteItem(null)} disabled={!!busyId}>لا، خليه</button>
      <button className="btn admin-delete-btn" onClick={remove} disabled={!!busyId}>{busyId?<><span className="spinner"/> جاري الحذف…</>:'أيوه، احذف'}</button></div>
    </div></div>}
 </main>;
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

  useEffect(() => {
    if (route.startsWith('#/')) window.scrollTo({top:0,behavior:'instant'});
    else if (['#why','#contact','#services','#accessories','#phones'].includes(route)) {
      requestAnimationFrame(() => document.getElementById(route.slice(1))?.scrollIntoView());
    }
  }, [route]);

  if (route.startsWith('#admin')) return <Admin />;
  const categoryType = Object.entries(CATEGORIES).find(([,meta]) => route === `#/${meta.route}`)?.[0];

  const by = (type) => items.filter((i) => i.type === type);
  const showAccessories = settings?.accessoriesEnabled === true;
  const showPhones = settings?.phonesEnabled === true;
  const marqueeItems = [
    'تغيير شاشات', 'بطاريات', 'سوكت شحن', 'أعطال بوردة',
    ...(showAccessories ? ['إكسسوارات'] : []),
    ...(showPhones ? ['تليفونات للبيع'] : []),
    'قطع غيار عالية الجودة',
  ];

  const header = (
      <header className="header">
        <div className="container header-in">
          <a className="brand" href="#/" aria-label="عطلان فون | Atlan Phone"><Logo className="logo-navbar"/></a>
          <nav><a href="#/services">الصيانة</a>{showAccessories&&<a href="#/accessories">الإكسسوارات</a>}{showPhones&&<a href="#/phones">تليفونات للبيع</a>}<a href="#why">ليه إحنا؟</a><a href="#contact">تواصل</a></nav>
          <div className="header-actions">
            <a className="header-phone" href={`tel:+${PHONES[0].international}`}><Icon d={ICONS.phone} size={16}/><span dir="ltr">{PHONES[0].local}</span></a>
            <a className="btn btn-small" href={waLink('السلام عليكم، موبايلي عطلان وعايز أصلحه')} target="_blank" rel="noreferrer">صلّح موبايلك</a>
          </div>
        </div>
      </header>
  );
  const footer = (
    <>
      <footer className="footer"><div className="container footer-grid">
        <div className="footer-brand"><Logo className="logo-footer" tone="light"/><p>عطلان فون | Atlan Phone</p><span>{OWNER_NAME}</span></div>
        <div><h4>خدماتنا</h4><a href="#/services">صيانة أعطال الهواتف</a>{showAccessories&&<a href="#/accessories">إكسسوارات</a>}{showPhones&&<a href="#/phones">تليفونات للبيع</a>}</div>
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
  if (categoryType) return <CategoryPage type={categoryType} items={by(categoryType)} enabled={categoryType==='service'||(categoryType==='accessory'?showAccessories:showPhones)} settingsReady={settings!==null} header={header} footer={footer} />;
  return (
    <>
      {header}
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

        <Section id="services" kicker="خدمات الصيانة" title="أي عطل… له حل عندنا" sub="من الشاشة المكسورة لأعطال البوردة، بنشخص صح ونصلح بقطع غيار عالية الجودة — وبنقولك التكلفة قبل ما نبدأ." items={by('service')} allHref="#/services" allLabel="شوف كل الخدمات" />
        {showAccessories&&<Section id="accessories" kicker="الإكسسوارات" title="حماية وشياكة لموبايلك" sub="كفرات واسكرينات وشواحن وكابلات تخلي موبايلك يعيش أطول ويبان أحلى." items={by('accessory')} tone="section-alt" allHref="#/accessories" allLabel="شوف كل الإكسسوارات" />}
        {showPhones&&<Section id="phones" kicker="تليفونات للبيع" title="جاهز لتليفون جديد؟" sub="تليفونات متاحة للبيع بحالة ممتازة وأسعار على قد الإيد — اسأل عن المتاح دلوقتي." items={by('phone')} allHref="#/phones" allLabel="شوف كل التليفونات" />}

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
      {footer}
    </>
  );
}
