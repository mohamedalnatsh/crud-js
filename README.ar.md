# CRUDS | إدارة المنتجات

<div dir="ltr">

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black) ![Live Demo](https://img.shields.io/badge/Live%20Demo-2F855A?style=flat-square&logo=githubpages&logoColor=white)

</div>

🌐 [English](README.md)

أداة صغيرة بـ JavaScript عادي لإدارة المنتجات: إضافة منتج وتعديله في مكانه وحذفه، والبحث بالاسم أو بالتصنيف، وكل شيء محفوظ في المتصفح.

**[افتح النسخة الحية](https://mohamedalnatsh.github.io/crud-js/)**

---

## نظرة عامة

تمرين CRUD الكلاسيكي وقد صار أداة صغيرة قابلة للاستخدام. يأخذ النموذج اسماً وتصنيفاً وسعراً وضرائب وإعلانات وخصماً وعدداً، ويحسب الإجمالي أثناء الكتابة. تُعرض الصفوف في جدول يمكن تعديل كل صف فيه أو حذفه، والقائمة كلها محفوظة في `localStorage` فلا يضيع شيء عند التحديث.

## المميزات

- **إنشاء وقراءة وتعديل وحذف**: جدول واحد ونموذج واحد، بلا إعادة تحميل للصفحة.
- **إجمالي تلقائي**: الدالة `calcTotal()` تحسب `(السعر + الضرائب + الإعلانات) − الخصم` مع كل ضغطة مفتاح.
- **عدد عند الإنشاء**: حقل العدد يضيف عدة نسخ من المنتج نفسه في خطوة واحدة.
- **بحث**: تصفية الجدول بالاسم أو بالتصنيف، ولكل منهما زر خاص.
- **حفظ محلي**: قائمة المنتجات محفوظة في Local Storage داخل المتصفح.
- **واجهة داكنة** مدمجة، مهيّأة لإدخال بيانات سريع.

## التقنيات المستخدمة

| المجال | التقنيات |
| :--- | :--- |
| البنية | HTML5 |
| التنسيق | CSS3 |
| المنطق | JavaScript عادي (`crud.js`) |
| التخزين | Web Storage (`localStorage`) |
| الاستضافة | GitHub Pages |

## التشغيل والإعداد

لا خطوة بناء ولا مكتبات. استنسخ المستودع:

```bash
git clone https://github.com/mohamedalnatsh/crud-js.git
cd crud-js
```

افتح `index.html` مباشرة، أو شغّل سيرفراً محلياً:

```bash
python -m http.server 8000
```

ثم افتح <http://localhost:8000>.

## طريقة الاستخدام

1. **إنشاء**: املأ الحقول (الاسم، التصنيف، السعر، الضرائب، الإعلانات، الخصم، العدد). الإجمالي يتحدث تلقائياً؛ اضغط **Create**.
2. **بحث**: اكتب في حقل البحث ثم اختر **Search By Title** أو **Search By Category**.
3. **تعديل**: اضغط **Update** في الصف، عدّل القيم ثم أكّد.
4. **حذف**: اضغط **Delete** في الصف لإزالته نهائياً.

## هيكل المشروع

```text
crud-js/
├── index.html      # النموذج وأزرار البحث وجدول النتائج
├── style.css       # الواجهة الداكنة
└── crud.js         # منطق CRUD وحساب الإجمالي والبحث والتخزين المحلي
```

## المؤلف

**محمد عبد النبي (النتشة)**، مطوّر واجهات أمامية وبرمجيات.

- GitHub: [@mohamedalnatsh](https://github.com/mohamedalnatsh)
- الموقع الشخصي: [mohamedalnatsh.github.io/portfolio](https://mohamedalnatsh.github.io/portfolio/)
- البريد: [mohamed.alnatsh@gmail.com](mailto:mohamed.alnatsh@gmail.com)

## الترخيص

المستودع لا يحتوي على ملف ترخيص. راجع المؤلف قبل إعادة استخدام الكود.
