# Phase 01 — Clarifications with the Business Owner

- Questions sent: 2026-12-10
- Answers received: 2026-12-10
- Answers are recorded exactly as received (Arabic). They are part of the approved business input.

| ID | Area | Question | Answer (Business Owner) | Status |
|---|---|---|---|---|
| Q-01 | Assets | Is the asset number generated automatically or entered by the user? Any required format? | رقم الأصل يتم توليده تلقائيًا بواسطة النظام، ويجب أن يكون فريدًا وغير قابل للتعديل. لا يوجد شكل محدد مطلوب للرقم. | Answered |
| Q-02 | Assets | One image or more per asset? Is it mandatory? | صورة واحدة فقط لكل أصل، والصورة اختيارية. | Answered |
| Q-03 | Assets | Is a deleted asset removed permanently or archived? | يتم أرشفة الأصل عند حذفه، ولا يظهر ضمن الأصول النشطة أو نتائج البحث أو الخريطة أو المؤشرات. لا توجد حاجة إلى واجهة لإدارة الأرشيف أو استعادة الأصول ضمن النطاق الحالي. | Answered |
| Q-04 | Assets | "Tracking condition": do we need status change history, or only the current status? | الحالة الحالية للأصل كافية، ولا توجد حاجة إلى الاحتفاظ بتاريخ تغييرات الحالة. | Answered |
| Q-05 | Nearby assets | What distance counts as "nearby"? | يعتبر الأصل قريبًا إذا كانت المسافة بينه وبين الأصل المراد تسجيله 10 أمتار أو أقل. | Answered |
| Q-06 | Nearby assets | When a nearby asset exists: warn or block? Same category only? | يظهر النظام تحذيرًا للمستخدم دون منع التسجيل، ويكون التحقق من الأصول المتقاربة ضمن نفس التصنيف فقط، مع إمكانية استكمال التسجيل. | Answered |
| Q-07 | Users | Who creates user accounts? Is there self-registration? | يتم إنشاء حسابات المستخدمين وإدارتها بواسطة مدير النظام فقط، ولا يوجد تسجيل ذاتي. | Answered |
| Q-08 | Users | Can the Viewer see the Dashboard? | نعم، يستطيع مستخدم الاستعراض (Viewer) الاطلاع على لوحة المؤشرات، بالإضافة إلى الأصول والخريطة والبحث والتصفية، دون صلاحيات تعديل البيانات. | Answered |
| Q-09 | Categories | Can a category that has assets be deleted? | لا يمكن حذف تصنيف مرتبط بأي أصل، بما في ذلك الأصول المؤرشفة. | Answered |
| Q-10 | Map & search | Which fields are used for search and filtering? | البحث باستخدام اسم الأصل أو رقمه، والتصفية باستخدام التصنيف والحالة ونطاق تاريخ التسجيل. تنعكس نتائج البحث والتصفية على قائمة الأصول والخريطة. | Answered |
| Q-11 | Map | Is a specific base map or GIS technology required? | لا توجد خريطة أساس أو تقنية GIS محددة مسبقًا. اختيار الخريطة والتقنية المناسبة مسؤولية فريق التنفيذ، بشرط تغطية المملكة العربية السعودية وتحقيق متطلبات الأعمال، ومراعاة شروط الترخيص والتكلفة. | Answered (decision moves to Phase 03) |
| Q-12 | Scope | Are Excel export, import and extra reports out of scope? | نعم، التصدير إلى Excel والاستيراد والتقارير الإضافية خارج نطاق المشروع الحالي. المطلوب فقط لوحة المؤشرات المذكورة في وثيقة الأعمال. | Answered |

## New items raised by the answers
- Q-07 means the system needs **user management** (Admin creates and manages users). This was not in the original business input.
- Q-11 is a technical decision → record it as an ADR in Phase 03.

## Round 2 — remaining minor gaps (found 2026-12-10 while writing the specification)
These gaps do not block the specification. Each one is written into `requirements.md` as an `ASSUMPTION`
using the proposed default. The Business Owner confirms or corrects them when approving Phase 01.

| ID | Area | Question | Why it matters | Proposed default | Answer | Status |
|---|---|---|---|---|---|---|
| Q-13 | Assets | Which asset fields are mandatory, and what are the length limits? | Form validation and test cases | Name, category, status and location are mandatory. Image and notes are optional. Name max 100 characters, notes max 1,000 characters. | | Open |
| Q-14 | Assets | Is the registration date set automatically by the system, or entered by the user? Can it be edited? | Data integrity and the date-range filter | The system sets it automatically to the creation date. It cannot be edited. | | Open |
| Q-15 | Assets / Map | Must the asset location be inside Saudi Arabia? | Validation of an invalid location | A location outside Saudi Arabia is rejected with an error message. | | Open |
| Q-16 | Assets | Which image formats and what maximum file size are allowed? | Storage, upload on mobile networks | JPG or PNG, max 5 MB. | | Open |
| Q-17 | Categories / Language | Are category names entered in both Arabic and English? Are asset name and notes entered in one language? | Bilingual display and data entry | Category has an Arabic name and an English name, both required and unique. Asset name and notes are free text in a single field (any language). | | Open |
| Q-18 | Users | What can the Admin do with user accounts (edit, change role, reset password, deactivate, delete)? Can there be more than one Admin? | User management was added by Q-07 and has no details | Admin can create, edit, change role, reset password and deactivate/reactivate users. No hard delete. Several Admins are allowed. An Admin cannot deactivate their own account. A deactivated user cannot log in. | | Open |
| Q-19 | General | Which calendar and date format are used: Gregorian or Hijri? | Saudi context, display of registration date | Gregorian calendar, format DD/MM/YYYY, time zone Asia/Riyadh. | | Open |
| Q-20 | Nearby assets | Is the nearby check also done when an asset is edited (location or category changed)? Does it include archived assets? | Completeness of duplicate prevention | Yes, the same warning is shown on edit when location or category changes. Only active assets are checked. | | Open |
