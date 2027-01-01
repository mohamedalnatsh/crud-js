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
