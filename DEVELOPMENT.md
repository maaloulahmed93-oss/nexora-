# 🚀 دليل التطوير المحلي - Nexora

## 📋 المتطلبات الأساسية

- ✅ Node.js v22+ (موجود)
- ✅ npm v10+ (موجود)
- ✅ Git (موجود ومتصل بـ GitHub)
- ✅ Vercel Account (للـ deployment)

---

## 🔧 إعداد البيئة المحلية (أول مرة)

### 1️⃣ تثبيت المكتبات

```bash
npm install
```

### 2️⃣ إعداد متغيرات البيئة

افتح ملف `.env.local` وأضف `MONGODB_URI` من Vercel:

1. اذهب إلى: https://vercel.com/dashboard
2. افتح مشروع **nexora**
3. Settings → Environment Variables
4. انسخ قيمة `MONGODB_URI`
5. ضعها في `.env.local`:

```env
MONGODB_URI="mongodb+srv://your-actual-connection-string"
```

### 3️⃣ تشغيل المشروع محلياً

```bash
npm run dev
```

الموقع سيفتح على: **http://localhost:3000**

---

## 🌳 Git Workflow - التطوير والـ Deploy

### البنية:

```
Local Machine (أنت)
    ↓ git push
GitHub Repository
    ↓ auto deploy (Vercel webhook)
Vercel Production (maxxstram-store.com)
```

### سيناريو 1: تطوير على الـ main مباشرة (سريع)

```bash
# 1. عدل على الكود محلياً
# 2. اختبر على localhost:3000
# 3. احفظ التغييرات في Git:

git add .
git commit -m "وصف التعديل"
git push origin main

# ✅ Vercel سيعمل deploy تلقائياً خلال 1-2 دقيقة
```

### سيناريو 2: تطوير على فرع منفصل (آمن)

```bash
# 1. أنشئ فرع جديد للتطوير
git checkout -b feature/اسم-الميزة

# 2. عدل واختبر محلياً

# 3. احفظ التعديلات
git add .
git commit -m "وصف التعديل"
git push origin feature/اسم-الميزة

# 4. افتح Pull Request على GitHub
# 5. راجع التغييرات
# 6. اعمل Merge للـ main

# ✅ بعد الـ Merge، Vercel سيعمل deploy تلقائياً
```

---

## 🔄 الأوامر الأساسية

### تطوير

```bash
npm run dev          # تشغيل السيرفر المحلي (localhost:3000)
npm run build        # بناء المشروع للإنتاج (اختبار قبل Deploy)
npm run start        # تشغيل النسخة المبنية محلياً
npm run lint         # فحص الأخطاء في الكود
```

### Git

```bash
git status           # شوف الملفات المعدلة
git branch           # شوف الفروع الموجودة
git log --oneline    # شوف آخر التعديلات
git diff             # شوف التغييرات بالتفصيل
```

---

## 📂 الملفات المهمة

| الملف | الوصف | يُرفع على Git؟ |
|------|-------|---------------|
| `.env.local` | متغيرات البيئة المحلية | ❌ لا |
| `.env.example` | نموذج لمتغيرات البيئة | ✅ نعم |
| `package.json` | المكتبات والسكريبتات | ✅ نعم |
| `next.config.ts` | إعدادات Next.js | ✅ نعم |
| `.gitignore` | الملفات المستبعدة من Git | ✅ نعم |

---

## 🎯 أفضل الممارسات

### ✅ قبل كل Push:

1. **اختبر محلياً**: تأكد أن كل شيء يشتغل على `localhost:3000`
2. **Build Test**: شغل `npm run build` للتأكد من عدم وجود أخطاء
3. **Commit Message واضح**: استخدم رسائل وصفية بالعربي أو الإنجليزي

### ✅ بعد كل Push:

1. **تابع الـ Deploy**: اذهب إلى Vercel Dashboard وشوف حالة الـ Deploy
2. **اختبر Production**: افتح `maxxstram-store.com` وتأكد أن كل شيء شغال
3. **شيك الـ Logs**: إذا صار خطأ، شوف logs في Vercel

---

## 🔥 Vercel - الـ Deploy التلقائي

### كيف يشتغل:

1. تعمل `git push` للـ GitHub
2. Vercel يستقبل إشعار (webhook)
3. يسحب آخر نسخة من الكود
4. يشغل `npm run build`
5. ينشر الموقع تلقائياً

### متابعة الـ Deploy:

- Dashboard: https://vercel.com/dashboard
- Deployments → شوف حالة آخر deploy
- Logs → إذا صار خطأ، الأخطاء تظهر هنا

### Preview Deployments:

- كل فرع (branch) جديد يحصل على URL مؤقت للاختبار
- مثال: `nexora-git-feature-branch.vercel.app`

---

## 🐛 استكشاف الأخطاء

### المشروع ما يشتغل محلياً؟

```bash
# 1. تأكد من تثبيت المكتبات
npm install

# 2. امسح الـ cache
npm run clean
rm -rf .next node_modules package-lock.json
npm install

# 3. تأكد من MONGODB_URI في .env.local
```

### الـ Deploy فشل على Vercel؟

1. شوف الـ Logs في Vercel Dashboard
2. تأكد من Environment Variables في Vercel
3. تأكد من أن `npm run build` يشتغل محلياً

### قاعدة البيانات ما تتصل؟

1. تأكد من `MONGODB_URI` صحيح
2. تأكد من MongoDB Atlas يسمح بالاتصال من جهازك
3. شوف Network Access في MongoDB Atlas

---

## 📞 الدعم

إذا واجهتك مشكلة:
1. شوف الـ console في المتصفح (F12)
2. شوف الـ terminal logs
3. شوف Vercel deployment logs
4. اسأل! 😊

---

## 🎉 جاهز للتطوير!

الآن يمكنك:
- ✅ تعديل الكود محلياً
- ✅ اختبار على localhost:3000
- ✅ Push للـ Git
- ✅ Vercel ينشر تلقائياً! 🚀
