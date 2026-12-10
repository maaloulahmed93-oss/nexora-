# 🌳 Git & Deploy Workflow

## 🎯 الهدف: تطوير محلي → Push → Deploy تلقائي

---

## 📊 البنية الحالية

```
┌──────────────────────────┐
│  Local Machine (جهازك)   │
│  localhost:3000          │
│  - تطوير واختبار         │
└──────────┬───────────────┘
           │
           │ git push
           ↓
┌──────────────────────────┐
│  GitHub Repository       │
│  nexora-.git             │
│  - تخزين الكود           │
└──────────┬───────────────┘
           │
           │ Vercel Webhook (تلقائي)
           ↓
┌──────────────────────────┐
│  Vercel Deployment       │
│  maxxstram-store.com     │
│  - النشر التلقائي        │
└──────────┬───────────────┘
           │
           │ يقرأ من
           ↓
┌──────────────────────────┐
│  MongoDB Atlas           │
│  nexora database         │
│  - قاعدة البيانات        │
└──────────────────────────┘
```

---

## 🚀 الخطوات العملية

### 🔵 المرة الأولى (Setup)

```bash
# 1. تأكد أنك في مجلد المشروع
cd c:\Users\ahmed\Desktop\nexora-

# 2. ثبت المكتبات
npm install

# 3. افتح .env.local وضع MONGODB_URI من Vercel
# (شوف DEVELOPMENT.md للتفاصيل)

# 4. شغل المشروع محلياً
npm run dev

# ✅ افتح: http://localhost:3000
```

---

### 🔄 الـ Workflow اليومي

#### **السيناريو 1: تعديل سريع (مباشرة على main)**

```bash
# 1. شوف حالة Git
git status

# 2. عدل الملفات اللي تبيها
# مثلاً: app/page.tsx, components/Header.tsx, الخ...

# 3. اختبر محلياً
npm run dev
# افتح localhost:3000 وتأكد أن التعديل شغال

# 4. (اختياري ولكن موصى به) اختبر الـ build
npm run build

# 5. احفظ التعديلات
git add .
git commit -m "وصف التعديل بالعربي أو الإنجليزي"

# 6. ارفع للـ GitHub
git push origin main

# ✅ Vercel سيبدأ Deploy تلقائياً!
# شوف: https://vercel.com/dashboard
```

#### **السيناريو 2: ميزة كبيرة (استخدام branches)**

```bash
# 1. أنشئ فرع جديد
git checkout -b feature/اسم-الميزة
# أمثلة: 
# - feature/new-payment-method
# - fix/chat-bug
# - update/product-images

# 2. عدل واختبر محلياً
npm run dev

# 3. احفظ تدريجياً
git add .
git commit -m "خطوة 1: وصف التعديل"
# ... استمر في التطوير ...
git add .
git commit -m "خطوة 2: وصف التعديل"

# 4. ارفع الفرع
git push origin feature/اسم-الميزة

# 5. اذهب إلى GitHub وأنشئ Pull Request
# https://github.com/maaloulahmed93-oss/nexora-

# 6. راجع التغييرات واعمل Merge

# 7. ارجع للـ main وحدثه
git checkout main
git pull origin main

# ✅ Deploy تلقائي سيحصل بعد الـ Merge!
```

---

## 📋 أوامر Git الأساسية

### معلومات الوضع الحالي

```bash
git status              # شوف الملفات المعدلة
git branch              # شوف الفرع الحالي
git log --oneline -5    # شوف آخر 5 commits
git diff                # شوف التعديلات بالتفصيل
```

### التعديل والحفظ

```bash
git add <file>          # أضف ملف معين
git add .               # أضف كل الملفات المعدلة
git commit -m "رسالة"   # احفظ التعديلات
git push                # ارفع للـ GitHub
```

### إدارة الفروع

```bash
git branch                      # شوف كل الفروع
git checkout -b new-branch      # أنشئ فرع جديد
git checkout main               # ارجع لفرع main
git merge feature-branch        # ادمج فرع في الفرع الحالي
git branch -d feature-branch    # امسح فرع محلي
```

### التحديث والمزامنة

```bash
git pull origin main    # اسحب آخر تحديثات من GitHub
git fetch --all         # جيب معلومات كل الفروع
git reset --hard        # (احذر!) ألغي كل التعديلات المحلية
```

---

## ⚡ نصائح للـ Performance

### قبل كل Push:

```bash
# 1. نظف الكود
npm run lint

# 2. اختبر الـ Build
npm run build

# 3. شوف حجم التعديلات
git diff --stat

# 4. تأكد من عدم رفع ملفات حساسة
git status
# تأكد أن .env.local غير موجود في القائمة!
```

### مراقبة الـ Deploy:

1. **Vercel Dashboard**: https://vercel.com/dashboard
   - شوف Deployments
   - شوف الـ Logs إذا صار خطأ
   - شوف Build Time والأداء

2. **GitHub Actions** (إذا كان مفعل):
   - اذهب لـ Repository → Actions
   - شوف حالة الـ workflows

---

## 🛡️ الأمان وأفضل الممارسات

### ✅ افعل:

- استخدم `.env.local` لأي معلومات حساسة محلياً
- اكتب commit messages واضحة
- اختبر محلياً قبل كل push
- استخدم branches للميزات الكبيرة
- راجع الكود قبل الـ Merge

### ❌ لا تفعل:

- لا ترفع `.env.local` للـ Git (محمي تلقائياً بـ .gitignore)
- لا تعمل `git push --force` على main
- لا ترفع `node_modules` (محمي بـ .gitignore)
- لا تضع كلمات سر في الكود
- لا تعمل commits كبيرة جداً (قسمها)

---

## 🔥 Vercel Environment Variables

### Production (على Vercel):

الإعدادات موجودة في: **Vercel Dashboard → Settings → Environment Variables**

متغيرات مهمة:
- `MONGODB_URI` - قاعدة البيانات
- `NEXT_PUBLIC_SITE_URL` - رابط الموقع
- `SESSION_SECRET` - للجلسات الآمنة

### Local (على جهازك):

كل الإعدادات في `.env.local` (لا يُرفع على Git)

---

## 📊 مثال عملي كامل

```bash
# يوم الاثنين: تبي تضيف ميزة جديدة
cd c:\Users\ahmed\Desktop\nexora-
git checkout -b feature/add-new-product

# تعدل الكود...
# تضيف منتج جديد في lib/data.ts

npm run dev  # اختبار محلي
# شوف localhost:3000 → كل شيء تمام ✅

git add lib/data.ts
git commit -m "feat: add new IPTV product"
git push origin feature/add-new-product

# يوم الثلاثاء: مراجعة
# اذهب لـ GitHub → افتح Pull Request → راجع → Merge

# Deploy تلقائي! 🚀
# بعد دقيقة: maxxstram-store.com محدث!

git checkout main
git pull origin main
# جاهز لميزة جديدة! 🎉
```

---

## 🆘 استكشاف الأخطاء

### Push فشل:

```bash
# إذا فشل git push:
git pull origin main  # اسحب آخر تحديثات
# حل أي Conflicts
git push origin main
```

### Deploy فشل على Vercel:

1. اذهب لـ Vercel Dashboard → Deployments
2. افتح الـ Deploy الفاشل
3. شوف الـ Build Logs
4. غالباً المشكلة في:
   - خطأ syntax في الكود
   - مكتبة ناقصة في package.json
   - متغير بيئة ناقص

### Local ما يشتغل بعد Pull:

```bash
# بعد أي git pull، شغل:
npm install  # تحديث المكتبات
npm run dev  # شغل من جديد
```

---

## 🎉 الخلاصة

```
1. عدل الكود محلياً
2. اختبر على localhost:3000
3. git add . && git commit -m "..."
4. git push origin main
5. Vercel ينشر تلقائياً! 🚀
```

**أهم شي**: اختبر محلياً قبل كل Push! 💪
