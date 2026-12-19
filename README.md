# عطلان فون | Atlan Phone

موقع صيانة موبايلات وقطع غيار وإكسسوارات وتليفونات للبيع.
React (Vite) + Express API + MongoDB (Mongoose)، جاهز للنشر على Vercel.

## المميزات
- صفحة رئيسية عربي RTL بألوان اللوجو (كحلي + برتقالي).
- أقسام: خدمات صيانة، إكسسوارات، تليفونات للبيع — كلها من قاعدة البيانات.
- لوحة تحكم على `/#admin` لإضافة وتعديل وحذف وإخفاء الخدمات والمنتجات، محمية بكلمة مرور.
- بيانات بداية بتتزرع تلقائيًا أول مرة (من غير أسعار — السعر الفاضي بيظهر "اسأل عن السعر")، وعدّلها من اللوحة.
- أزرار اتصال وواتساب بالرقمين 01109115996 و01109115995 في الهيدر والهيرو والفوتر، مع العنوان: وسط البلد – شارع عبد العزيز، والاسم الظاهر Mohamed Ismail.
- خدمات صيانة أعطال الهواتف وقطع غيار عالية الجودة وخدمة بتكلفة مناسبة.

## التشغيل محليًا
```bash
npm install
cp .env.example .env   # وحط قيمك
npm run dev:api        # الـ API على http://localhost:5000
npm run dev            # الفرونت على http://localhost:5173
```

## خطوات النشر

### 1) MongoDB Atlas
1. اعمل حساب على https://cloud.mongodb.com واعمل Cluster مجاني (M0).
2. من **Database Access** اعمل مستخدم وكلمة مرور.
3. من **Network Access** ضيف `0.0.0.0/0` (عشان Vercel يقدر يوصل).
4. من **Connect → Drivers** انسخ رابط الاتصال، وحط اسم قاعدة البيانات `atlan-phone` قبل علامة `?`.

### 2) Vercel
1. ارفع المشروع على GitHub (من غير ملف `.env`).
2. على https://vercel.com اعمل **Add New → Project** واختار الريبو. الإعدادات جاهزة من `vercel.json`.
3. في **Settings → Environment Variables** ضيف:
   - `MONGODB_URI` — رابط Atlas
   - `ADMIN_PASSWORD` — كلمة مرور لوحة التحكم
   - `ADMIN_SECRET` — نص طويل عشوائي
   - `VITE_WHATSAPP_NUMBER` — اختياري؛ رقم الواتساب الأساسي بصيغة دولية من غير `+`، والافتراضي `201109115996`
4. اعمل **Deploy**. بعد النشر افتح `https://your-project.vercel.app/api/health` للتأكد إن قاعدة البيانات متصلة.
5. ادخل `/#admin` وسجل دخول وعدّل الخدمات والمنتجات والأسعار.

> ملحوظة: `VITE_WHATSAPP_NUMBER` بيتبني وقت النشر، فلو غيرته اعمل Redeploy.

## بنية المشروع
```
api/index.js      # نقطة دخول Vercel Serverless
server/app.js     # Express API + موديل Mongoose + حماية الأدمن
server/index.js   # تشغيل الـ API محليًا
src/App.jsx       # الصفحة الرئيسية + لوحة التحكم
src/styles.css    # الستايل (كحلي/برتقالي، RTL)
src/logo.js       # اللوجو مضمّن كنص base64 (data URI)
vercel.json       # إعدادات النشر والراوتنج
.env.example      # قالب متغيرات البيئة
```
