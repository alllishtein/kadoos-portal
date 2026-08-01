# راهنمای کاربری — فهرست نقش‌ها

منبع حقیقت نقش‌ها: enum `Role` در Prisma + seed سیستم `AppRole` (`system.*` در `lib/auth/permissions/legacy-map.ts`).
نقش‌های سفارشی (custom AppRole) در این فهرست نیستند؛ فقط نقش‌های سیستمی ثابت.

اسکرین‌شات‌ها در پوشه [`تصاویر/`](./تصاویر/) و PDFهای آماده در [`pdf/`](./pdf/) هستند.
در اپ فقط **مدیر ارشد** از منوی «راهنمای کاربر» (`/admin/user-guides`) به PDFها دسترسی دارد.

بازتولید PDF: `npm run guides:pdf`

| نقش (کد سیستم) | فایل | وضعیت | توضیح یک‌خطی |
|---|---|---|---|
| SUPER_ADMIN (`system.super_admin`) | [راهنمای-مدیر-ارشد.md](./راهنمای-مدیر-ارشد.md) | کامل شد | مالک پلتفرم؛ دسترسی کامل به کاتالوگ مجوزها و بدون محدودیت SiteFeatureFlag |
| MANAGING_DIRECTOR (`system.managing_director`) | [راهنمای-مدیرعامل.md](./راهنمای-مدیرعامل.md) | کامل شد | بالاترین نقش مشتری (مدیرعامل)؛ تقریباً همهٔ ماژول‌های سازمانی در محدودهٔ قابلیت‌های فعال سایت |
| HR_MANAGER (`system.hr_manager`) | [راهنمای-مدیر-منابع-انسانی.md](./راهنمای-مدیر-منابع-انسانی.md) | کامل شد | منابع انسانی؛ ساختار سازمان و مدیریت حقوق و دستمزد |
| FINANCE_MANAGER (`system.finance_manager`) | [راهنمای-مدیر-مالی.md](./راهنمای-مدیر-مالی.md) | کامل شد | مدیریت مالی کامل (شامل ابطال) و مسیر مدیریت حقوق |
| ACCOUNTANT (`system.accountant`) | [راهنمای-حسابدار.md](./راهنمای-حسابدار.md) | کامل شد | ثبت و گزارش مالی بدون ابطال تراکنش؛ دسترسی حقوق ادمین |
| CRM_SUPPORT_AGENT (`system.crm_support_agent`) | [راهنمای-پشتیبان-CRM.md](./راهنمای-پشتیبان-CRM.md) | کامل شد | پشتیبانی تیکت در سطح دپارتمان و بررسی درخواست‌های همکاری |
| DEPARTMENT_LEADER (`system.department_leader`) | [راهنمای-مسئول-دپارتمان.md](./راهنمای-مسئول-دپارتمان.md) | کامل شد | مسئول دپارتمان؛ تیکت‌های دپارتمان خود و مدیریت گفتگوی دپارتمان |
| OPERATIONS_MANAGER (`system.operations_manager`) | [راهنمای-مدیر-عملیات.md](./راهنمای-مدیر-عملیات.md) | کامل شد | مدیریت کامل عملیات روزانه (مأموریت، بازدید، تقویم، گزارش) |
| FIELD_INSPECTOR (`system.field_inspector`) | [راهنمای-ناظر-کارگاهی.md](./راهنمای-ناظر-کارگاهی.md) | کامل شد | ناظر کارگاهی؛ بازدید و گزارش عملیات (بدون مأموریت) |
| COLLABORATING_ENGINEER (`system.collaborating_engineer`) | [راهنمای-مهندس-همکار.md](./راهنمای-مهندس-همکار.md) | کامل شد | مهندس همکار تأییدشده؛ دسترسی پورتال محدود (تیکت خود، همکاری، پیام‌رسان) |
| EXTERNAL_USER (`system.external_user`) | [راهنمای-کاربر-بیرونی.md](./راهنمای-کاربر-بیرونی.md) | کامل شد | کاربر بیرونی قبل از تأیید همکاری؛ حداقل دسترسی پورتال |

## اندازه نقش‌ها (برای نگهداری بعدی)

- **بزرگ:** SUPER_ADMIN، MANAGING_DIRECTOR
- **متوسط:** HR_MANAGER، FINANCE_MANAGER، ACCOUNTANT، CRM_SUPPORT_AGENT، OPERATIONS_MANAGER
- **کوچک:** DEPARTMENT_LEADER، FIELD_INSPECTOR، COLLABORATING_ENGINEER، EXTERNAL_USER
