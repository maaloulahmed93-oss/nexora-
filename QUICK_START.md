# ⚡ Quick Start - ابدأ في دقيقتين!

## 🚀 الخطوات (أول مرة فقط)

### 1️⃣ ثبت المكتبات
```bash
npm install
```

### 2️⃣ أضف MONGODB_URI

افتح ملف `.env.local` وعدل هذا السطر:

```env
MONGODB_URI="mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/nexora?retryWrites=true&w=majority"
```

**كيف تحصل عليه؟**
- اذهب إلى: https://vercel.com/dashboard
- افتح مشروع nexora
- Settings → Environment Variables
- انسخ قيمة `MONGODB_URI`

### 3️⃣ شغل المشروع
```bash
npm run dev
```

افتح: **http://localhost:3000** 🎉

---

## 🔄 Workflow اليومي

```bash
# 1. عدل الكود
# 2. اختبر على localhost:3000
# 3. احفظ وارفع:

git add .
git commit -m "وصف التعديل"
git push origin main

# ✅ Vercel سيعمل deploy تلقائياً!
```

---

## 📚 للمزيد من التفاصيل:

- **[DEVELOPMENT.md](./DEVELOPMENT.md)** - دليل التطوير الكامل
- **[GIT_WORKFLOW.md](./GIT_WORKFLOW.md)** - شرح Git والـ Deploy

---

## 🆘 مشكلة؟

```bash
# امسح الـ cache وثبت من جديد:
npm run clean
rm -rf node_modules .next
npm install
npm run dev
```

---

## ✅ جاهز!

الآن يمكنك:
- ✅ التطوير المحلي على `localhost:3000`
- ✅ Push للـ Git وتحصل على Deploy تلقائي
- ✅ نفس قاعدة البيانات من Vercel
