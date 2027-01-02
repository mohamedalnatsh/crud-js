/**
 * ملف التخصيص — هذا هو الملف الوحيد الذي يعدّله صاحب المتجر.
 *
 * كل ما هنا بيانات فقط، ولا يوجد منطق برمجي. عدّل القيم ثم أعد تحميل الصفحة.
 * ما لا تعدّله هنا: اسم التطبيق في ملف manifest.webmanifest (سطران: name و short_name)،
 * والأيقونات في جذر المشروع (favicon.svg و icon-*.png و apple-touch-icon.png).
 */
export const CONFIG = {
  brand: {
    shopName: 'دفتري',
    subtitle: 'نقطة بيع ومخزون بدون إنترنت',
    pageTitleSuffix: 'إدارة المخزون ونقطة البيع',
    welcomeTitle: 'مرحباً بك في دفتري',
    description: 'دفتري - نظام إدارة المخزون ونقطة البيع بدون إنترنت للمتاجر الصغيرة',
    tagline: 'كاشير متجرك، في جيبك.',
    positioning:
      'كاشير ومخزون عربي يعمل على هاتف أو لابتوب بلا إنترنت. بياناتك تبقى على جهازك، بلا حساب وبلا اشتراك.',
    audience: 'لبقالة أو الميني ماركت أو محل الهواتف والقرطاسية: جهاز واحد، وتلّة واحدة.',
    receiptFooter: 'شكراً لزيارتكم',
  },

  // ما يظهر في شاشة الترحيب أول ما يفتح التطبيق.
  welcome: {
    benefits: [
      { title: 'يبيع بلا إنترنت', text: 'البيع والمخزون والتقارير كلها على الجهاز، حتى لو انقطع الاتصال.' },
      { title: 'يعرف مخزونك وربحك', text: 'كل بيعة تنقص المخزون فوراً، وترى ربح اليوم قبل أن تسكّر.' },
      { title: 'بياناتك عندك', text: 'بلا حساب ولا اشتراك، ونسخة كاملة تُصدَّر بضغطة.' },
    ],
  },

  // دليل الاستخدام داخل التطبيق: زر «؟» في الشريط العلوي.
  guide: {
    sections: [
      {
        title: 'أول تشغيل',
        items: [
          'من تبويب التقارير ← إعدادات المتجر: اكتب اسم المحل واضبط العملة وسعر الصرف.',
          'من تبويب المخزون ← إضافة منتج جديد: الاسم، الرمز، التكلفة، سعر البيع، والكمية.',
          'أو اضغط «حمّل بيانات تجريبية» لتجربة البيع والتقارير قبل أن تدخل بضاعتك.',
        ],
      },
      {
        title: 'البيع',
        items: [
          'اضغط بطاقة المنتج لإضافتها للسلة، واضغطها مرة أخرى لزيادة الكمية.',
          'اكتب الخصم في خانة الخصم قبل إتمام البيع.',
          '«إتمام البيع وتحديث المخزون» ينقص الكميات فوراً ويسجّل الفاتورة.',
        ],
      },
      {
        title: 'المخزون',
        items: [
          'أزرار +1 و-1 تعدّل الكمية بسرعة، و«تعديل» يفتح كل حقول المنتج.',
          '«استلام بضاعة» يضيف كمية واردة لصنف واحد بخطوة واحدة.',
          '«جرد المخزون» يمشي على الأصناف واحداً واحداً: أدخل العدد الفعلي واحفظ.',
          'حد تنبيه النقص يظهر في تبويب المخزون وفي التقارير.',
        ],
      },
      {
        title: 'التقارير',
        items: [
          'اختر التاريخ لترى مبيعات ذلك اليوم وربحه وعدد فواتيره.',
          '«إلغاء الفاتورة» يعيد كمياتها للمخزون ويمنع تكرار الإلغاء.',
          '«طباعة الملخص اليومي» تخرج صفحة نظيفة بلا أزرار.',
        ],
      },
      {
        title: 'النسخ الاحتياطي',
        items: [
          'صدّر نسخة JSON كاملة أسبوعياً واحفظها خارج الجهاز.',
          '«استعادة JSON» ترجّع كل شيء كما كان.',
          'ملفات CSV تُصدَّر بترميز UTF-8 BOM لتفتح بالعربية في Excel.',
        ],
      },
      {
        title: 'أسئلة شائعة',
        items: [
          'وين تُحفظ البيانات؟ في متصفح جهازك، لا على سيرفر.',
          'مسحت بيانات المتصفح؟ لا تُستعاد إلا من نسخة JSON محفوظة عندك.',
          'كيف أنقل الدفتر لجهاز آخر؟ صدّر JSON من الجهاز القديم واستعدها في الجديد.',
        ],
      },
    ],
  },

  // جولة أول تشغيل: أربع خطوات، تظهر مرة واحدة فقط.
  tour: {
    steps: [
      { title: 'هذه شاشة البيع', text: 'بطاقات المنتجات أمامك. اضغط المنتج لإضافته للسلة، ثم أتمّ البيع من الزر الأخضر.', tab: 'pos' },
      { title: 'هنا مخزونك', text: 'أضف منتجاً، استلم بضاعة، أو اعمل جرداً. الكميات تنقص تلقائياً مع كل بيعة.', tab: 'inventory' },
      { title: 'وهنا تقاريرك', text: 'مبيعات اليوم وربحه وعدد الفواتير، وكل فاتورة قابلة للإلغاء أو الطباعة.', tab: 'reports' },
      { title: 'لا تنسَ النسخة الاحتياطية', text: 'من نفس التبويب صدّر نسخة JSON أسبوعياً. هي وسيلتك الوحيدة لنقل الدفتر أو استعادته.', tab: 'reports' },
    ],
  },

  // ألوان الواجهة. اتركها كما هي إن لم يكن للعميل هوية لونية.
  theme: {
    primary: '#10b981',
    primaryHover: '#059669',
    accent: '#38bdf8',
    accentHover: '#0ea5e9',
  },

  // العملة الأساسية هي التي تُخزَّن بها كل المبالغ في المتصفح.
  // العملة البديلة للعرض فقط، وسعرها = كم وحدة من الأساسية تساوي وحدة بديلة واحدة.
  // لتعطيل زر تبديل العملة نهائياً: enabled: false
  currency: {
    base: { code: 'ILS', symbol: '₪', label: 'شيكل', symbolBefore: false },
    alternate: { code: 'USD', symbol: '$', label: 'دولار', rate: 3.7, symbolBefore: true, enabled: true },
    default: 'base', // 'base' أو 'alternate': العملة التي يبدأ بها المتجر
  },

  inventory: {
    defaultMinStock: 5,
  },

  categories: ['بقالة', 'مشروبات', 'إلكترونيات', 'قرطاسية', 'منظفات', 'أخرى'],

  colorTags: [
    { id: 'emerald', label: 'أخضر' },
    { id: 'blue', label: 'أزرق' },
    { id: 'amber', label: 'ذهبي' },
    { id: 'rose', label: 'أحمر' },
    { id: 'violet', label: 'بنفسجي' },
    { id: 'slate', label: 'رمادي' },
  ],

  // مفتاح التخزين في المتصفح. غيّره مرة واحدة عند التسليم لعميل جديد،
  // ولا تغيّره بعد أن يبدأ المتجر بالعمل لأنه يخفي البيانات القديمة عن التطبيق.
  storage: { key: 'daftari_pos_v1' },

  // بيانات العرض التجريبي. تظهر عند "تحميل بيانات تجريبية" وعند "إعادة تعيين بيانات العرض".
  // استبدلها بمنتجات العميل الحقيقية إن أراد أن يبدأ بكتالوجه.
  demo: {
    products: [
      { id: 'prd_demo_1', sku: 'EL-101', title: 'شاحن سريع Type-C 20W', category: 'إلكترونيات', colorTag: 'blue', costPrice: 18, sellPrice: 30, stock: 14, minStock: 4 },
      { id: 'prd_demo_2', sku: 'EL-102', title: 'كابل شحن مضفر 1.5م', category: 'إلكترونيات', colorTag: 'blue', costPrice: 7, sellPrice: 15, stock: 3, minStock: 5 },
      { id: 'prd_demo_3', sku: 'DR-201', title: 'قهوة عربية سريعة التحضير', category: 'مشروبات', colorTag: 'amber', costPrice: 11, sellPrice: 18, stock: 22, minStock: 6 },
      { id: 'prd_demo_4', sku: 'GR-301', title: 'زيت زيتون بكر 1 لتر', category: 'بقالة', colorTag: 'emerald', costPrice: 38, sellPrice: 50, stock: 8, minStock: 3 },
      { id: 'prd_demo_5', sku: 'ST-401', title: 'دفتر سلك جامعي 200 ورقة', category: 'قرطاسية', colorTag: 'violet', costPrice: 6, sellPrice: 12, stock: 4, minStock: 5 },
      { id: 'prd_demo_6', sku: 'CL-501', title: 'سائل جلي مركز 750 مل', category: 'منظفات', colorTag: 'rose', costPrice: 8, sellPrice: 14, stock: 16, minStock: 4 },
    ],
    sales: [
      {
        id: 'sal_demo_1',
        items: [
          { productId: 'prd_demo_1', sku: 'EL-101', title: 'شاحن سريع Type-C 20W', qty: 1, unitCost: 18, unitPrice: 30 },
          { productId: 'prd_demo_3', sku: 'DR-201', title: 'قهوة عربية سريعة التحضير', qty: 2, unitCost: 11, unitPrice: 18 },
        ],
        discount: 2,
        total: 64,
        profit: 24,
        status: 'completed',
      },
    ],
  },
};

export const BASE_CURRENCY = CONFIG.currency.base;
export const ALT_CURRENCY = CONFIG.currency.alternate;

export function isAlternateCurrency(code) {
  return code === ALT_CURRENCY.code;
}

export function defaultCurrencyCode() {
  return CONFIG.currency.default === 'alternate' ? ALT_CURRENCY.code : BASE_CURRENCY.code;
}

export function currencyCodes() {
  return [BASE_CURRENCY.code, ALT_CURRENCY.code];
}
