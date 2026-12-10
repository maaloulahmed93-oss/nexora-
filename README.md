<div align="center">

# 🚀 Nexora - IPTV Store Platform

**متجر إلكتروني متكامل لبيع اشتراكات IPTV**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com)
[![Live Site](https://img.shields.io/badge/Live-maxxstram--store.com-blue)](https://maxxstram-store.com)

</div>

---

## 📋 نظرة عامة

Nexora هو منصة متكاملة لبيع وإدارة اشتراكات IPTV، مبني بـ Next.js 15 وMongoDB، مع لوحة تحكم للمسؤولين ونظام دعم فني مدمج.

### ✨ المميزات الرئيسية

- 🎬 **كتالوج منتجات IPTV** - عرض وإدارة اشتراكات متعددة
- 🛒 **نظام طلبات متقدم** - سلة شراء وأكواد خصم
- 💬 **دعم فني مباشر** - Live Chat مع ترجمة تلقائية (عربي/إنجليزي)
- 👨‍💼 **لوحة تحكم Admin** - إدارة شاملة للطلبات والمنتجات
- 📊 **تحليلات مدمجة** - تتبع الزوار والطلبات
- 🔐 **نظام أمان متقدم** - جلسات آمنة وتشفير
- 🌐 **متعدد اللغات** - عربي/إنجليزي مع ترجمة تلقائية
- 📱 **Responsive** - متوافق مع جميع الأجهزة

---

## 🛠️ التقنيات المستخدمة

| الجزء | التقنية |
|------|---------|
| **Frontend** | Next.js 15, React 19, TypeScript |
| **Styling** | Tailwind CSS v4 |
| **Backend** | Next.js API Routes |
| **Database** | MongoDB Atlas |
| **Deployment** | Vercel (Auto Deploy) |
| **Animations** | Framer Motion |
| **Forms** | React Hook Form |

---

## ⚡ البدء السريع

### المتطلبات

- Node.js 20+
- npm أو yarn
- حساب MongoDB Atlas
- حساب Vercel (للـ deploy)

### التثبيت والتشغيل

```bash
# 1. استنساخ المشروع
git clone https://github.com/maaloulahmed93-oss/nexora-.git
cd nexora-

# 2. تثبيت المكتبات
npm install

# 3. إعداد البيئة
# انسخ .env.example إلى .env.local
# أضف MONGODB_URI من Vercel أو MongoDB Atlas

# 4. تشغيل المشروع
npm run dev
```

افتح [http://localhost:3000](http://localhost:3000) 🎉

---

## 📚 الدلائل

- **[QUICK_START.md](./QUICK_START.md)** - ابدأ في دقيقتين
- **[DEVELOPMENT.md](./DEVELOPMENT.md)** - دليل التطوير الكامل
- **[GIT_WORKFLOW.md](./GIT_WORKFLOW.md)** - Git والـ Deploy التلقائي

---

## 🏗️ هيكل المشروع

```
nexora-/
├── app/                    # Next.js App Router
│   ├── api/               # Backend API Routes
│   │   ├── admin/         # Admin authentication
│   │   ├── orders/        # Order management
│   │   ├── products/      # Product CRUD
│   │   ├── chat/          # Live chat system
│   │   └── ...
│   ├── admin/             # Admin dashboard
│   └── ...
├── components/            # React Components
├── lib/                   # Utilities & Logic
│   ├── data.ts           # Product catalog
│   ├── mongodb.ts        # Database connection
│   └── server/           # Server-side functions
├── context/              # React Context
├── hooks/                # Custom React Hooks
└── public/               # Static assets
```

---

## 🔄 Git Workflow

```bash
# التطوير المحلي
1. عدل الكود محلياً
2. اختبر على localhost:3000
3. git add . && git commit -m "..."
4. git push origin main

# ✅ Vercel ينشر تلقائياً خلال دقائق!
```

---

## 🌐 Deploy على Vercel

المشروع متصل تلقائياً بـ Vercel:

1. أي Push لـ `main` → Deploy تلقائي للـ Production
2. أي فرع جديد → Preview URL للاختبار
3. متغيرات البيئة في: Vercel Dashboard → Settings

**الموقع المباشر**: https://maxxstram-store.com

---

## 🔐 متغيرات البيئة

### Production (Vercel)
في Vercel Dashboard → Settings → Environment Variables:

```env
MONGODB_URI=mongodb+srv://...
NEXT_PUBLIC_SITE_URL=https://maxxstram-store.com
```

### Local (.env.local)
```env
MONGODB_URI=mongodb+srv://...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

⚠️ **لا ترفع `.env.local` على Git أبداً!**

---

## 📊 المميزات التفصيلية

### للعملاء:
- تصفح كتالوج المنتجات بالفلاتر
- إضافة للسلة وأكواد خصم
- تتبع الطلبات بالبريد الإلكتروني
- دعم فني مباشر مع الترجمة

### للمسؤولين:
- لوحة تحكم شاملة
- إدارة الطلبات (قبول/رفض/تعديل)
- إدارة المنتجات والأسعار
- إحصائيات وتحليلات
- إدارة حسابات IPTV الجاهزة

---

## 🤝 المساهمة

المشروع خاص حالياً، لكن يمكن فتح Issues للمشاكل أو الاقتراحات.

---

## 📄 الترخيص

هذا المشروع ملكية خاصة - جميع الحقوق محفوظة

---

## 📞 التواصل

- **الموقع**: https://maxxstram-store.com
- **GitHub**: https://github.com/maaloulahmed93-oss

---

<div align="center">

**مبني بـ ❤️ باستخدام Next.js & MongoDB**

</div>
