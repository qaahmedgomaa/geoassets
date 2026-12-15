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

## Round 2 — remaining minor gaps
- Questions sent: 2026-12-10 (proposed defaults were written as `ASSUMPTION` A-01 … A-10 in `requirements.md` v0.1)
- Answers received: 2026-12-10
- Answers are recorded exactly as received (Arabic). The numbers (1)–(12) are the item numbers in the Business Owner's reply.
- Business Owner statement: «جميع قرارات الأعمال والافتراضات المذكورة أعلاه معتمدة». The phase itself is approved only after the Business Owner reviews the final version of the Phase 01 outputs.

| ID | Area | Question | Why it matters | Proposed default | Answer (Business Owner) | Status |
|---|---|---|---|---|---|---|
| Q-13 | Assets | Which asset fields are mandatory, and what are the length limits? | Form validation and test cases | Name, category, status and location are mandatory. Image and notes are optional. Name max 100 characters, notes max 1,000 characters. | (1) الحقول الإجبارية: معتمد كما هو، بما في ذلك الحد الأقصى لعدد الحروف. | Answered |
| Q-14 | Assets | Is the registration date set automatically by the system, or entered by the user? Can it be edited? | Data integrity and the date-range filter | The system sets it automatically to the creation date. It cannot be edited. | (2) تاريخ التسجيل: معتمد. | Answered |
| Q-15 | Assets / Map | Must the asset location be inside Saudi Arabia? | Validation of an invalid location | A location outside Saudi Arabia is rejected with an error message. | (3) الموقع الجغرافي: معتمد، يجب أن يكون الموقع داخل حدود المملكة العربية السعودية. | Answered |
| Q-16 | Assets | Which image formats and what maximum file size are allowed? | Storage, upload on mobile networks | JPG or PNG, max 5 MB. | (4) الصورة: معتمد. | Answered |
| Q-17 | Categories / Language | Are category names entered in both Arabic and English? Are asset name and notes entered in one language? | Bilingual display and data entry | Category has an Arabic name and an English name, both required and unique. Asset name and notes are free text in a single field (any language). | (5) اللغة: معتمد، مع السماح بتكرار اسم الأصل، بينما لا يسمح بتكرار أسماء التصنيفات باللغة نفسها. | Answered |
| Q-18 | Users | What can the Admin do with user accounts (edit, change role, reset password, deactivate, delete)? Can there be more than one Admin? | User management was added by Q-07 and has no details | Admin can create, edit, change role, reset password and deactivate/reactivate users. No hard delete. Several Admins are allowed. An Admin cannot deactivate their own account. A deactivated user cannot log in. | (6) إدارة المستخدمين: معتمد، مع عدم السماح للمدير بتغيير دوره بنفسه أو إيقاف حسابه. | Answered |
| Q-19 | General | Which calendar and date format are used: Gregorian or Hijri? | Saudi context, display of registration date | Gregorian calendar, format DD/MM/YYYY, time zone Asia/Riyadh. | (7) التاريخ والتوقيت: معتمد. | Answered |
| Q-20 | Nearby assets | Is the nearby check also done when an asset is edited (location or category changed)? Does it include archived assets? | Completeness of duplicate prevention | Yes, the same warning is shown on edit when location or category changes. Only active assets are checked. | (8) الأصول المتقاربة: معتمد، مع استبعاد الأصل الجاري تعديله من عملية المقارنة. | Answered |
| Q-21 | General / Language | What is the default user interface language? | What the user sees before choosing a language | Arabic is the default. The user can switch to English. | (11) لغة النظام الافتراضية: معتمد. | Answered |
| Q-22 | Users | Can any operation leave the system without an active Admin? | Nobody could manage the system any more | No. Every operation must keep at least one active Admin. | (12) آخر مدير: معتمد، ويجب ألا تؤدي أي عملية إلى عدم وجود مدير نظام نشط واحد على الأقل. | Answered |

### Confirmed technical defaults (no question ID)
| Item | Proposed default | Answer (Business Owner) | Status |
|---|---|---|---|
| A-10 Performance | Page load ≤ 3 s, search/filter ≤ 2 s with 10,000 assets | (9) الأداء: الأرقام المذكورة معتمدة كمستهدفات للأداء، على أن يتم التحقق منها في ظروف اختبار مناسبة وموثقة، وليس باعتبارها ضمانًا مطلقًا بغض النظر عن بيئة التشغيل أو سرعة الاتصال بالإنترنت. | Answered |
| A-09 Browsers | Latest Chrome, Edge, Safari, Firefox | (10) المتصفحات: معتمد، والمقصود آخر الإصدارات المستقرة. | Answered |

## Round 3 — 2026-12-13 (after the manager's review and the BO decision on TQ-11)

The BO decided TQ-11 = yes on 2026-12-13 (decisions-log D-43 → BR-23): search ignores Arabic letter variants and
diacritics; stored data is unchanged. One detail is not covered by that decision:

| ID | Area | Question | Why it matters | Proposed default | Answer (Business Owner) | Status |
|---|---|---|---|---|---|---|
| Q-23 | Search (BR-23) | Should search also ignore the Arabic **tatweel / kashida** (ـ), so "شـــجرة" is found by "شجرة"? | Names copied from documents often contain tatweel; it is a stretching mark, not a letter | Yes — ignore it in search only; stored data unchanged | | Open |

## Round 4 — 2026-12-15 (found during Phase 04 by the user)

The category "English name" field accepts Arabic letters (and "Arabic name" accepts Latin letters). No rule covers
this: BR-15 and REQ-CAT-02 only say both names are required, unique within the same language and at most 50
characters, and TC-35 accepts the same text in both fields. No change until the BO answers.

| ID | Area | Question | Why it matters | Proposed default | Answer (Business Owner) | Status |
|---|---|---|---|---|---|---|
| Q-24 | Categories / Language (BR-15, REQ-CAT-02) | Must the **English name** of a category contain no Arabic letters, and the **Arabic name** contain Arabic letters? | An English screen could show an Arabic category name (or the reverse) by mistake; names such as "LED", "5G" or a brand may be needed in both fields | English name: no Arabic letters (digits, Latin letters, spaces and punctuation allowed). Arabic name: any letters, so terms like "LED" stay possible. Field error if broken (new message). Existing categories are not changed | | Open |
