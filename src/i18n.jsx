import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const dict = {
  en: {
    subtitle: 'Fine Neckwear',
    motto: 'Define your presence',
    tagline: 'The finishing touch. For a greater you.',
    langSwitch: 'العربية',
    enter: 'Enter',
    // nav
    navCollection: 'Collection',
    navBox: 'The Box',
    navOrder: 'How to Order',
    navContact: 'Contact',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    openBag: 'Open order bag',
    // hero
    heroTitle1: 'The finishing touch.',
    heroTitle2: 'For a greater you.',
    heroLead: 'Fine silk neckwear, cut and finished by hand — delivered in our signature burgundy box.',
    heroCta: 'Explore the Collection',
    heroFollow: 'Follow us',
    heroBadge: 'Style · Character · Confidence · ',
    heroEst: 'Maison de cravates',
    scroll: 'Scroll',
    // marquee
    marquee: ['Style', 'Character', 'Confidence', 'Details make a difference', 'A well-tied life', 'Style beyond time'],
    // spotlight
    mostWanted: 'Most wanted',
    houseFavourites: 'The House Favourites',
    // catalog
    theCollection: 'The Collection',
    catalogTitle: 'Ties, made to be remembered',
    catalogLead: 'Browse every Bellmont tie. Add your favourites to your order and send it to us in one message.',
    allTies: 'All Ties',
    searchPh: 'Search ties, silk, stripe…',
    clearSearch: 'Clear search',
    filters: 'Filters',
    sort: 'Sort',
    sortFeatured: 'Featured',
    sortNew: 'Newest',
    sortName: 'Name A–Z',
    colour: 'Colour',
    pattern: 'Pattern',
    all: 'All',
    availability: 'Availability',
    inStockOnly: 'In stock only',
    tie: 'tie',
    ties: 'ties',
    clearAll: 'Clear all filters',
    noMatch: 'No ties match your selection.',
    resetFilters: 'Reset filters',
    patterns: { solid: 'Solid', weave: 'Grenadine', twill: 'Twill', stripe: 'Stripe', dots: 'Dots', check: 'Check', herringbone: 'Herringbone', foulard: 'Foulard' },
    tags: { bestseller: 'Bestseller', new: 'New', limited: 'Limited', soldout: 'Sold out' },
    // card / quick view / product
    quickView: 'Quick view',
    add: 'Add',
    addToOrder: 'Add to order',
    soldOut: 'Sold out',
    orderNow: 'Order now',
    viewDetails: 'View full details',
    close: 'Close',
    material: 'Material',
    width: 'Width',
    length: 'Length',
    ref: 'Ref.',
    reference: 'Reference',
    back: 'Back to collection',
    notFound: 'Tie not found',
    inStockMsg: 'In stock — ready to ship',
    soldOutMsg: 'Currently sold out — message us to reserve',
    orderWhatsapp: 'Order on WhatsApp',
    askInstagram: 'Ask on Instagram',
    perks: ['Delivered in the signature Bellmont box', 'Hand-finished, hand-rolled edges', 'Personal service by message'],
    related: 'You may also like',
    // experience
    boxEyebrow: 'The Bellmont Box',
    boxTitle: 'Details make a difference.',
    boxText:
      'Every tie arrives folded in monogrammed tissue, banded by hand and laid in our signature burgundy box — finished with a sealed card and a rope-handled carrier. Ready to wear, or ready to give.',
    features: [
      ['Pure silk', 'Fine silk, hand-finished edges'],
      ['Gift ready', 'Signature box in every order'],
      ['Fast delivery', 'Delivered to your door'],
    ],
    bannerSub: 'Style — Character — Confidence',
    // order
    ordering: 'Ordering',
    orderTitle: 'As simple as a message',
    steps: [
      ['Choose your tie', 'Browse the collection and add the ties you love to your order.'],
      ['Send us a message', 'Your order is sent to us on WhatsApp or Instagram in one tap.'],
      ['Receive the box', 'We confirm, prepare and deliver it in the signature Bellmont box.'],
    ],
    chatWhatsapp: 'Chat on WhatsApp',
    dmInstagram: 'DM on Instagram',
    // footer
    follow: 'Follow',
    contact: 'Contact',
    howToOrder: 'How to order',
    rights: 'All rights reserved.',
    // bag
    yourOrder: 'Your Order',
    emptyOrder: 'Your order is empty.',
    browse: 'Browse the collection',
    total: 'Total',
    bagNote: 'Your order is sent to us as a message. We’ll confirm availability, delivery and payment with you directly.',
    sendWhatsapp: 'Send order on WhatsApp',
    copyInstagram: 'Send order on Instagram',
    copyOrder: 'Copy order text',
    copied: 'Order copied.',
    copiedInstagram: 'Order copied — paste it in the Instagram chat and send.',
    copyFailed: 'Could not copy. Please select the order and copy it manually.',
    decrease: 'Decrease',
    increase: 'Increase',
    remove: 'Remove',
    // messages
    orderIntro: 'Hello Bellmont, I would like to order:',
    hello: 'Hello Bellmont!',
    floatChat: 'Chat with us',
  },

  ar: {
    subtitle: 'ربطات عنق فاخرة',
    motto: 'اصنع حضورك',
    tagline: 'اللمسة الأخيرة. لنسخة أعظم منك.',
    langSwitch: 'English',
    enter: 'ادخل',
    navCollection: 'المجموعة',
    navBox: 'العلبة',
    navOrder: 'طريقة الطلب',
    navContact: 'تواصل معنا',
    openMenu: 'فتح القائمة',
    closeMenu: 'إغلاق القائمة',
    openBag: 'فتح سلة الطلب',
    heroTitle1: 'اللمسة الأخيرة.',
    heroTitle2: 'لنسخة أعظم منك.',
    heroLead: 'ربطات عنق من الحرير الفاخر، مقصوصة ومُشطّبة يدوياً — تصلك في علبتنا العنابية المميزة.',
    heroCta: 'اكتشف المجموعة',
    heroFollow: 'تابعنا',
    heroBadge: 'أناقة · شخصية · ثقة · ',
    heroEst: 'دار ربطات العنق',
    scroll: 'مرّر',
    marquee: ['أناقة', 'شخصية', 'ثقة', 'التفاصيل تصنع الفرق', 'حياة بعقدة متقنة', 'أناقة تتجاوز الزمن'],
    mostWanted: 'الأكثر طلباً',
    houseFavourites: 'المفضّلة لدى الدار',
    theCollection: 'المجموعة',
    catalogTitle: 'ربطات عنق صُنعت لتُذكر',
    catalogLead: 'تصفّح جميع ربطات بيلمونت. أضف ما يعجبك إلى طلبك وأرسله إلينا برسالة واحدة.',
    allTies: 'كل الربطات',
    searchPh: 'ابحث عن ربطة، حرير، خطوط…',
    clearSearch: 'مسح البحث',
    filters: 'تصفية',
    sort: 'ترتيب',
    sortFeatured: 'المميّزة',
    sortNew: 'الأحدث',
    sortName: 'الاسم',
    colour: 'اللون',
    pattern: 'النقشة',
    all: 'الكل',
    availability: 'التوفّر',
    inStockOnly: 'المتوفّر فقط',
    tie: 'ربطة',
    ties: 'ربطات',
    clearAll: 'مسح كل الفلاتر',
    noMatch: 'لا توجد ربطات تطابق اختيارك.',
    resetFilters: 'إعادة ضبط الفلاتر',
    patterns: { solid: 'سادة', weave: 'غرينادين', twill: 'تويل', stripe: 'خطوط', dots: 'نقاط', check: 'مربعات', herringbone: 'عظم السمكة', foulard: 'فولار' },
    tags: { bestseller: 'الأكثر مبيعاً', new: 'جديد', limited: 'إصدار محدود', soldout: 'نفدت الكمية' },
    quickView: 'نظرة سريعة',
    add: 'أضف',
    addToOrder: 'أضف إلى الطلب',
    soldOut: 'نفدت الكمية',
    orderNow: 'اطلب الآن',
    viewDetails: 'عرض كل التفاصيل',
    close: 'إغلاق',
    material: 'الخامة',
    width: 'العرض',
    length: 'الطول',
    ref: 'الرمز',
    reference: 'الرمز',
    back: 'العودة إلى المجموعة',
    notFound: 'الربطة غير موجودة',
    inStockMsg: 'متوفّرة — جاهزة للشحن',
    soldOutMsg: 'نفدت حالياً — راسلنا لحجزها',
    orderWhatsapp: 'اطلب عبر واتساب',
    askInstagram: 'اسألنا على إنستغرام',
    perks: ['تصلك في علبة بيلمونت المميزة', 'حواف مُشطّبة ومطوية يدوياً', 'خدمة شخصية عبر الرسائل'],
    related: 'قد يعجبك أيضاً',
    boxEyebrow: 'علبة بيلمونت',
    boxTitle: 'التفاصيل تصنع الفرق.',
    boxText:
      'تصلك كل ربطة مطوية في ورق يحمل شعارنا، ملفوفة بشريط يدوي داخل علبتنا العنابية المميزة — مع بطاقة مختومة وحقيبة بمقابض من الحبال. جاهزة لترتديها، أو لتهديها.',
    features: [
      ['حرير خالص', 'حرير فاخر بحواف مُشطّبة يدوياً'],
      ['جاهزة للإهداء', 'علبة مميزة مع كل طلب'],
      ['توصيل سريع', 'نوصلها حتى باب بيتك'],
    ],
    bannerSub: 'أناقة — شخصية — ثقة',
    ordering: 'الطلب',
    orderTitle: 'بسهولة رسالة واحدة',
    steps: [
      ['اختر ربطتك', 'تصفّح المجموعة وأضف الربطات التي تعجبك إلى طلبك.'],
      ['أرسل لنا رسالة', 'يُرسَل طلبك إلينا عبر واتساب أو إنستغرام بلمسة واحدة.'],
      ['استلم العلبة', 'نؤكد طلبك ونجهّزه ونوصله في علبة بيلمونت المميزة.'],
    ],
    chatWhatsapp: 'تحدّث معنا على واتساب',
    dmInstagram: 'راسلنا على إنستغرام',
    follow: 'تابعنا',
    contact: 'تواصل',
    howToOrder: 'طريقة الطلب',
    rights: 'جميع الحقوق محفوظة.',
    yourOrder: 'طلبك',
    emptyOrder: 'طلبك فارغ.',
    browse: 'تصفّح المجموعة',
    total: 'المجموع',
    bagNote: 'يُرسَل طلبك إلينا كرسالة، وسنؤكد معك التوفّر والتوصيل وطريقة الدفع مباشرة.',
    sendWhatsapp: 'أرسل الطلب عبر واتساب',
    copyInstagram: 'أرسل الطلب عبر إنستغرام',
    copyOrder: 'نسخ نص الطلب',
    copied: 'تم نسخ الطلب.',
    copiedInstagram: 'تم نسخ الطلب — الصقه في محادثة إنستغرام وأرسله.',
    copyFailed: 'تعذّر النسخ. يرجى نسخ الطلب يدوياً.',
    decrease: 'إنقاص',
    increase: 'زيادة',
    remove: 'حذف',
    orderIntro: 'مرحباً بيلمونت، أرغب بطلب:',
    hello: 'مرحباً بيلمونت!',
    floatChat: 'تحدّث معنا',
  },
}

const LangContext = createContext(null)
const KEY = 'bellmont-lang'

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem(KEY) === 'ar' ? 'ar' : 'en'
    } catch {
      return 'en'
    }
  })

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(KEY, lang)
    } catch {
      /* storage unavailable */
    }
  }, [lang])

  const toggle = useCallback(() => setLang((l) => (l === 'ar' ? 'en' : 'ar')), [])

  const value = useMemo(() => {
    const t = (key) => dict[lang][key] ?? dict.en[key] ?? key
    /** Localised field from catalog data: L(tie, 'name') -> tie.name_ar in Arabic, falling back to English. */
    const L = (obj, field) => (obj ? (lang === 'ar' && obj[`${field}_ar`]) || obj[field] : '')
    return { lang, isAr: lang === 'ar', t, L, toggle, setLang }
  }, [lang, toggle])

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)
