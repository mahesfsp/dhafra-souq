'use strict';

/*
 * Dhafra Souq — a free shop page + QR code for Al Dhafra family businesses.
 * No server: the whole shop (name, WhatsApp number, products) is packed into
 * the link itself, so any producer can create a shop in two minutes and any
 * visitor can keep ordering by WhatsApp after the festival.
 *
 * v2: Arabic / English, edit my shop, clearer delivery wording.
 */

const app = document.getElementById('app');

const MAX_PRODUCTS = 8;
const LS_SAVED = 'dhafrasouq.saved.v1';   // shops a visitor saved
const LS_MINE = 'dhafrasouq.mine.v1';     // shops this device created (seller)
const LS_DRAFT = 'dhafrasouq.draft.v1';   // unfinished shop form
const LS_LANG = 'dhafrasouq.lang';

const ICONS = ['🌴', '🍯', '🧺', '🐪', '🥛', '🧀', '☕', '🍪', '🌶️', '🧴', '🪔', '🎨', '🧵', '🐟', '🥚', '🌿'];

// Values are stored in English inside the shop link; labels are translated.
const AREAS = {
  'Liwa': 'ليوا',
  "Mezaira'a": 'مزيرعة',
  'Madinat Zayed': 'مدينة زايد',
  'Ghayathi': 'غياثي',
  'Ruwais': 'الرويس',
  'Mirfa': 'المرفأ',
  'Sila': 'السلع',
  'Delma Island': 'جزيرة دلما',
  'Other – Al Dhafra': 'أخرى – الظفرة',
};
// Approximate real town-centre coordinates, used for the Discover map.
const AREA_COORDS = {
  'Liwa': [23.12, 53.62],
  "Mezaira'a": [23.142, 53.788],
  'Madinat Zayed': [23.684, 53.705],
  'Ghayathi': [23.835, 52.810],
  'Ruwais': [24.110, 52.730],
  'Mirfa': [24.103, 53.445],
  'Sila': [24.033, 51.760],
  'Delma Island': [24.507, 52.311],
  'Other – Al Dhafra': [23.65, 53.30],
};

// Where "List my shop" requests go. Put a WhatsApp number here (e.g. '971501234567')
// to receive them on WhatsApp; if empty, a GitHub issue is opened instead.
const LISTING_WHATSAPP = '';
const LISTING_ISSUE_URL = 'https://github.com/mahesfsp/dhafra-souq/issues/new';

const EMIRATES = {
  'Abu Dhabi': 'أبوظبي',
  'Al Dhafra': 'الظفرة',
  'Al Ain': 'العين',
  'Dubai': 'دبي',
  'Sharjah': 'الشارقة',
  'Ajman': 'عجمان',
  'Umm Al Quwain': 'أم القيوين',
  'Ras Al Khaimah': 'رأس الخيمة',
  'Fujairah': 'الفجيرة',
  'Outside UAE': 'خارج الإمارات',
};

/* ---------- language ---------- */

const STR = {
  en: {
    brand: 'Dhafra Souq',
    langBtn: 'عربي',
    navCreate: 'For sellers',
    navSaved: 'My shops',
    footer: 'Dhafra Souq · Tatweer Hackathon Edition 2 · Community track · Open source (MIT)',
    pageTitle: 'Dhafra Souq – keep buying from Al Dhafra families after the festival',
    heroEyebrow: 'Al Dhafra · Liwa Festival',
    heroTitle: "The festival ends. The sales shouldn't.",
    heroText: 'Hundreds of thousands of visitors buy dates, honey and crafts from Al Dhafra families at Liwa Festival – then go home, and the sales stop. <strong>Dhafra Souq</strong> gives every family business a free shop page and a QR code, so visitors can keep ordering by WhatsApp all year.',
    btnCreate: 'Create my shop – 2 min',
    btnDemo: 'See a demo shop',
    cardSellTitle: 'I sell in Al Dhafra',
    cardSellText: 'Add your products and WhatsApp number. Get a link and a QR poster to put on your stall.',
    cardVisitTitle: 'I visited Liwa',
    cardVisitText: 'Find the shops you saved at the festival and order again from home.',
    howTitle: 'How it works',
    how: [
      '<strong>Seller</strong> creates a shop page – no app, no account, no fees.',
      'Prints the <strong>QR poster</strong> and puts it on the festival stall or product bags.',
      '<strong>Visitor</strong> scans, saves the shop, and later orders on WhatsApp with one tap.',
      "The order arrives in the seller's own WhatsApp – they deliver by courier or pickup.",
    ],
    createTitle: 'Create your shop page',
    editTitle: 'Edit your shop',
    createSub: 'Free, no account. Orders go straight to your WhatsApp.',
    editSub: 'Change anything, then save. You will get a new link and QR code.',
    fShop: 'Shop name *', phShop: 'e.g. Umm Saeed Dates & Honey',
    fOwner: 'Owner / family name', phOwner: 'e.g. Umm Saeed',
    fWhats: 'WhatsApp number for orders *', phWhats: '050 123 4567',
    hWhats: 'UAE numbers like 050… are fine. Customer orders will open a chat with this number.',
    fArea: 'Where are you in Al Dhafra?',
    fStory: 'Your story (short)', phStory: 'Who you are, what makes your products special.',
    fDelivery: 'How do customers get their order?',
    hDelivery: 'Shown on your shop page – delivery fee, free delivery limit or pickup place.',
    phDelivery: 'e.g. Courier to all emirates, 25 AED. Free above 200 AED',
    fProducts: 'Products *', upTo: `up to ${MAX_PRODUCTS}`,
    colIcon: 'Icon', colName: 'Name', colPrice: 'Price (AED)', colUnit: 'Unit (size)',
    phPName: 'e.g. Khalas dates', phPrice: 'AED', phUnit: 'e.g. 1 kg box',
    removeProduct: 'Remove product',
    addProduct: '+ Add product',
    submitCreate: 'Create my shop link & QR',
    submitEdit: 'Save changes & get new link',
    cancelEdit: 'Cancel',
    errName: 'Please add a shop name.',
    errPhone: 'Please enter a valid WhatsApp number (e.g. 050 123 4567).',
    errProducts: 'Add at least one product with a name and a price.',
    errLong: 'This shop has too much text. Shorten the story or remove a product.',
    errLoc: 'The location must be a Google Maps link or coordinates like 23.14,53.78. Or leave it empty.',
    readyTitle: '🎉 Your shop is ready',
    updatedTitle: '✅ Your shop is updated',
    readyText: 'Share this link on WhatsApp or Instagram, and print the QR poster for your stall.',
    editNote: 'Use this new link and QR from now on. The old link still opens the old version, so replace any printed poster.',
    yourLink: 'Your shop link',
    openShop: 'Open my shop',
    copyLink: 'Copy link',
    printPoster: 'Print QR poster',
    shareWA: 'Share on WhatsApp',
    shareText: (name, url) => `Order from ${name} any time: ${url}`,
    qrFail: 'QR code could not load (check your internet). The link still works – copy and share it.',
    demoBadge: 'DEMO – fictional shop',
    by: 'by',
    saveShop: '🤍 Save this shop',
    savedShop: '❤️ Saved',
    shareShop: 'Share shop',
    editShop: '✏️ Edit my shop',
    sellerNote: 'You created this shop on this phone, so only you see the Edit button.',
    productsTitle: 'Products',
    yourDetails: 'Your details',
    bName: 'Your name', phBName: 'e.g. Aisha',
    bEmirate: 'Deliver to (emirate)',
    bNote: 'Area / address note (optional)', phBNote: 'e.g. Al Barsha, after 5 pm',
    total: 'Total',
    orderWA: 'Order on WhatsApp',
    toastSaved: 'Saved to My shops',
    toastRemoved: 'Removed from My shops',
    toastCopied: 'Copied',
    previewTitle: 'Order message preview',
    previewText: 'This is a demo shop, so nothing is sent. In a real shop this message opens in WhatsApp, addressed to the seller.',
    createReal: 'Create a real shop',
    close: 'Close',
    savedTitle: 'My Al Dhafra shops',
    savedSub: 'Shops you saved or ordered from. They stay on this phone so you can order again any time.',
    savedOn: 'saved',
    orderAgain: 'Order again',
    noSaved: 'No saved shops yet.',
    noSavedHint: 'Scan a shop\'s QR code at Liwa Festival and tap “Save this shop”, or try the demo.',
    openDemo: 'Open the demo shop',
    mineTitle: 'Shops I created (seller)',
    mineEdit: 'Edit',
    mineOpen: 'Open',
    brokenTitle: 'This shop link is broken',
    brokenText: 'The link may have been cut off when it was copied. Ask the shop to send it again, or scan their QR code.',
    goHome: 'Go to Dhafra Souq',
    // v2.1 – discover + seller tools
    navDiscover: 'Discover',
    btnDiscover: 'Discover Al Dhafra shops',
    cardDiscoverTitle: 'Discover Al Dhafra',
    cardDiscoverText: 'Browse family businesses across the whole region – Liwa, Mirfa, Ruwais, Sila and more – not only the festival grounds.',
    discTitle: 'Discover Al Dhafra shops',
    discSub: 'Family businesses across the region. Open a shop to order on WhatsApp, or get directions to visit outside the festival season.',
    discSim: 'Simulation: the sample shops below are fictional, placed at real Al Dhafra town locations. Real sellers are added when they ask to be listed.',
    discSearch: 'Search shops or products', allAreas: 'All areas', allCats: 'All types',
    discNone: 'No shops match. Try another area or type.',
    discMapFail: 'The map could not load (check your internet). The list below still works.',
    sample: 'Sample',
    openShopBtn: 'Open shop',
    directions: 'Directions',
    cats: { dates: 'Dates & honey', food: 'Home food & sweets', dairy: 'Camel milk & dairy', crafts: 'Crafts & baskets', oud: 'Oud & perfume', farm: 'Farm produce', sea: 'Fish & sea' },
    fHours: 'Opening hours / when you sell', phHours: 'e.g. Daily 4–10 pm · Liwa Festival every December',
    fInsta: 'Instagram (optional)', phInsta: '@yourshop',
    fLoc: 'Pickup / farm location (optional)', phLoc: 'Paste a Google Maps link or tap the button',
    hLoc: 'Lets visitors find you outside the festival season.',
    useLoc: '📍 Use my current location', locOk: 'Location added', locFail: 'Could not get your location. You can paste a Google Maps link instead.',
    hoursLabel: 'Open', visitUs: 'Visit us', instaLabel: 'Instagram',
    sellerTools: 'Seller tools',
    announce: '📣 Tell past customers',
    announceTitle: 'Message your past customers',
    announceHelp: 'Edit the message, then tap Send. WhatsApp opens so you can pick a broadcast list or your customers.',
    announceDefault: (name, url) => `Salam! 🌴 ${name} is back with fresh stock. Order any time by WhatsApp: ${url}\n\nالسلام عليكم! 🌴 ${name} عاد بمنتجات جديدة. اطلب في أي وقت عبر واتساب: ${url}`,
    send: 'Send on WhatsApp',
    listMe: '🗺️ List my shop in Discover',
    listMeHelp: 'Sends your shop link to the Dhafra Souq team to add you to the Discover map.',
    aed: 'AED',
    msgHello: 'Salam! New order via Dhafra Souq 🌴',
    msgShop: 'Shop',
    msgTotal: 'Total (before delivery)',
    msgName: 'Name',
    msgDeliver: 'Deliver to',
  },
  ar: {
    brand: 'سوق الظفرة',
    langBtn: 'English',
    navCreate: 'للبائعين',
    navSaved: 'متاجري',
    footer: 'سوق الظفرة · هاكاثون تطوير – النسخة الثانية · مسار المجتمع · مفتوح المصدر (MIT)',
    pageTitle: 'سوق الظفرة – واصل الشراء من عائلات الظفرة بعد المهرجان',
    heroEyebrow: 'الظفرة · مهرجان ليوا',
    heroTitle: 'ينتهي المهرجان، ولا تنتهي المبيعات.',
    heroText: 'يشتري مئات الآلاف من الزوار التمور والعسل والحِرف من عائلات الظفرة في مهرجان ليوا، ثم يعودون إلى بيوتهم فتتوقف المبيعات. يمنح <strong>سوق الظفرة</strong> كل مشروع عائلي صفحة متجر ورمز QR مجاناً، ليواصل الزوار الطلب عبر واتساب طوال العام.',
    btnCreate: 'أنشئ متجري – دقيقتان',
    btnDemo: 'شاهد متجراً تجريبياً',
    cardSellTitle: 'أبيع في الظفرة',
    cardSellText: 'أضف منتجاتك ورقم واتساب، واحصل على رابط وملصق QR لكشكك.',
    cardVisitTitle: 'زرت ليوا',
    cardVisitText: 'اعثر على المتاجر التي حفظتها في المهرجان واطلب منها مجدداً من بيتك.',
    howTitle: 'كيف يعمل',
    how: [
      '<strong>البائع</strong> ينشئ صفحة متجر – بلا تطبيق ولا حساب ولا رسوم.',
      'يطبع <strong>ملصق QR</strong> ويضعه على الكشك أو على أكياس المنتجات.',
      '<strong>الزائر</strong> يمسح الرمز ويحفظ المتجر، ثم يطلب لاحقاً عبر واتساب بلمسة واحدة.',
      'يصل الطلب إلى واتساب البائع مباشرة، فيرسله بالتوصيل أو للاستلام.',
    ],
    createTitle: 'أنشئ صفحة متجرك',
    editTitle: 'عدّل متجرك',
    createSub: 'مجاناً وبلا حساب. تصل الطلبات مباشرة إلى واتساب.',
    editSub: 'غيّر ما تريد ثم احفظ. ستحصل على رابط ورمز QR جديدين.',
    fShop: 'اسم المتجر *', phShop: 'مثال: تمور وعسل أم سعيد',
    fOwner: 'اسم المالك / العائلة', phOwner: 'مثال: أم سعيد',
    fWhats: 'رقم واتساب لاستقبال الطلبات *', phWhats: '050 123 4567',
    hWhats: 'أرقام الإمارات مثل 050… مقبولة. تُفتح طلبات العملاء في محادثة مع هذا الرقم.',
    fArea: 'أين أنت في الظفرة؟',
    fStory: 'قصتك (باختصار)', phStory: 'من أنت، وما الذي يميز منتجاتك.',
    fDelivery: 'كيف يستلم العملاء طلباتهم؟',
    hDelivery: 'تظهر في صفحة متجرك – رسوم التوصيل أو حد التوصيل المجاني أو مكان الاستلام.',
    phDelivery: 'مثال: توصيل لجميع الإمارات 25 درهماً، ومجاني فوق 200 درهم',
    fProducts: 'المنتجات *', upTo: `حتى ${MAX_PRODUCTS}`,
    colIcon: 'رمز', colName: 'الاسم', colPrice: 'السعر (درهم)', colUnit: 'الوحدة (الحجم)',
    phPName: 'مثال: تمر خلاص', phPrice: 'درهم', phUnit: 'مثال: علبة 1 كغ',
    removeProduct: 'حذف المنتج',
    addProduct: '+ أضف منتجاً',
    submitCreate: 'أنشئ رابط متجري ورمز QR',
    submitEdit: 'احفظ التعديلات واحصل على رابط جديد',
    cancelEdit: 'إلغاء',
    errName: 'يرجى إدخال اسم المتجر.',
    errPhone: 'يرجى إدخال رقم واتساب صحيح (مثل 050 123 4567).',
    errProducts: 'أضف منتجاً واحداً على الأقل مع الاسم والسعر.',
    errLong: 'نص المتجر طويل جداً. اختصر القصة أو احذف منتجاً.',
    errLoc: 'يجب أن يكون الموقع رابط خرائط جوجل أو إحداثيات مثل 23.14,53.78، أو اتركه فارغاً.',
    readyTitle: '🎉 متجرك جاهز',
    updatedTitle: '✅ تم تحديث متجرك',
    readyText: 'شارك هذا الرابط على واتساب أو إنستغرام، واطبع ملصق QR لكشكك.',
    editNote: 'استخدم هذا الرابط ورمز QR الجديدين من الآن. الرابط القديم يفتح النسخة السابقة، لذا استبدل أي ملصق مطبوع.',
    yourLink: 'رابط متجرك',
    openShop: 'افتح متجري',
    copyLink: 'انسخ الرابط',
    printPoster: 'اطبع ملصق QR',
    shareWA: 'شارك على واتساب',
    shareText: (name, url) => `اطلب من ${name} في أي وقت: ${url}`,
    qrFail: 'تعذّر تحميل رمز QR (تحقق من الإنترنت). الرابط يعمل – انسخه وشاركه.',
    demoBadge: 'تجريبي – متجر وهمي',
    by: 'من',
    saveShop: '🤍 احفظ هذا المتجر',
    savedShop: '❤️ محفوظ',
    shareShop: 'شارك المتجر',
    editShop: '✏️ عدّل متجري',
    sellerNote: 'أنشأت هذا المتجر على هذا الهاتف، لذلك يظهر لك زر التعديل وحدك.',
    productsTitle: 'المنتجات',
    yourDetails: 'بياناتك',
    bName: 'اسمك', phBName: 'مثال: عائشة',
    bEmirate: 'التوصيل إلى (الإمارة)',
    bNote: 'المنطقة / ملاحظة العنوان (اختياري)', phBNote: 'مثال: البرشاء، بعد الخامسة مساءً',
    total: 'المجموع',
    orderWA: 'اطلب عبر واتساب',
    toastSaved: 'تم الحفظ في متاجري',
    toastRemoved: 'تمت الإزالة من متاجري',
    toastCopied: 'تم النسخ',
    previewTitle: 'معاينة رسالة الطلب',
    previewText: 'هذا متجر تجريبي، لذلك لن يُرسل شيء. في المتجر الحقيقي تُفتح هذه الرسالة في واتساب موجهة إلى البائع.',
    createReal: 'أنشئ متجراً حقيقياً',
    close: 'إغلاق',
    savedTitle: 'متاجري في الظفرة',
    savedSub: 'المتاجر التي حفظتها أو طلبت منها. تبقى على هذا الهاتف لتطلب مجدداً في أي وقت.',
    savedOn: 'حُفظ في',
    orderAgain: 'اطلب مجدداً',
    noSaved: 'لا توجد متاجر محفوظة بعد.',
    noSavedHint: 'امسح رمز QR لأي متجر في مهرجان ليوا واضغط «احفظ هذا المتجر»، أو جرّب المتجر التجريبي.',
    openDemo: 'افتح المتجر التجريبي',
    mineTitle: 'متاجر أنشأتها (بائع)',
    mineEdit: 'تعديل',
    mineOpen: 'فتح',
    brokenTitle: 'رابط المتجر غير صالح',
    brokenText: 'ربما انقطع الرابط عند نسخه. اطلب من المتجر إرساله مجدداً، أو امسح رمز QR الخاص به.',
    goHome: 'اذهب إلى سوق الظفرة',
    navDiscover: 'اكتشف',
    btnDiscover: 'اكتشف متاجر الظفرة',
    cardDiscoverTitle: 'اكتشف الظفرة',
    cardDiscoverText: 'تصفح المشاريع العائلية في كل المنطقة – ليوا والمرفأ والرويس والسلع وغيرها – وليس أرض المهرجان فقط.',
    discTitle: 'اكتشف متاجر الظفرة',
    discSub: 'مشاريع عائلية في أنحاء المنطقة. افتح المتجر لتطلب عبر واتساب، أو احصل على الاتجاهات لزيارته خارج موسم المهرجان.',
    discSim: 'محاكاة: المتاجر النموذجية أدناه وهمية، ووُضعت في مواقع حقيقية لمدن الظفرة. يُضاف البائعون الحقيقيون عند طلبهم الإدراج.',
    discSearch: 'ابحث عن متجر أو منتج', allAreas: 'كل المناطق', allCats: 'كل الأنواع',
    discNone: 'لا توجد متاجر مطابقة. جرّب منطقة أو نوعاً آخر.',
    discMapFail: 'تعذّر تحميل الخريطة (تحقق من الإنترنت). القائمة أدناه تعمل.',
    sample: 'نموذج',
    openShopBtn: 'افتح المتجر',
    directions: 'الاتجاهات',
    cats: { dates: 'تمور وعسل', food: 'أكل بيتي وحلويات', dairy: 'حليب الإبل والألبان', crafts: 'حِرف وسلال', oud: 'عود وعطور', farm: 'منتجات المزارع', sea: 'أسماك وبحر' },
    fHours: 'ساعات العمل / مواسم البيع', phHours: 'مثال: يومياً 4–10 مساءً · مهرجان ليوا كل ديسمبر',
    fInsta: 'إنستغرام (اختياري)', phInsta: '@yourshop',
    fLoc: 'موقع الاستلام / المزرعة (اختياري)', phLoc: 'الصق رابط خرائط جوجل أو اضغط الزر',
    hLoc: 'يساعد الزوار على إيجادك خارج موسم المهرجان.',
    useLoc: '📍 استخدم موقعي الحالي', locOk: 'تمت إضافة الموقع', locFail: 'تعذّر تحديد موقعك. يمكنك لصق رابط خرائط جوجل بدلاً من ذلك.',
    hoursLabel: 'الدوام', visitUs: 'زورونا', instaLabel: 'إنستغرام',
    sellerTools: 'أدوات البائع',
    announce: '📣 أخبر عملاءك السابقين',
    announceTitle: 'راسل عملاءك السابقين',
    announceHelp: 'عدّل الرسالة ثم اضغط إرسال. سيفتح واتساب لتختار قائمة البث أو عملاءك.',
    announceDefault: (name, url) => `السلام عليكم! 🌴 ${name} عاد بمنتجات جديدة. اطلب في أي وقت عبر واتساب: ${url}\n\nSalam! 🌴 ${name} is back with fresh stock. Order any time by WhatsApp: ${url}`,
    send: 'أرسل عبر واتساب',
    listMe: '🗺️ أدرج متجري في صفحة اكتشف',
    listMeHelp: 'يرسل رابط متجرك إلى فريق سوق الظفرة لإضافتك إلى خريطة اكتشف.',
    aed: 'درهم',
    msgHello: 'السلام عليكم! طلب جديد عبر سوق الظفرة 🌴',
    msgShop: 'المتجر',
    msgTotal: 'المجموع (قبل التوصيل)',
    msgName: 'الاسم',
    msgDeliver: 'التوصيل إلى',
  },
};

function detectLang() {
  try {
    const saved = localStorage.getItem(LS_LANG);
    if (saved === 'en' || saved === 'ar') return saved;
  } catch { /* ignore */ }
  return (navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en';
}
let lang = detectLang();
const t = key => STR[lang][key] ?? STR.en[key] ?? key;
const areaLabel = a => (lang === 'ar' && AREAS[a]) || a;
const emirateLabel = e => (lang === 'ar' && EMIRATES[e]) || e;

function applyChrome() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.getElementById('brand').textContent = `🌴 ${t('brand')}`;
  document.getElementById('navDiscover').textContent = t('navDiscover');
  document.getElementById('navCreate').textContent = t('navCreate');
  document.getElementById('navSaved').textContent = t('navSaved');
  document.getElementById('langBtn').textContent = t('langBtn');
  document.getElementById('footer').textContent = t('footer');
}

document.getElementById('langBtn').addEventListener('click', () => {
  lang = lang === 'en' ? 'ar' : 'en';
  try { localStorage.setItem(LS_LANG, lang); } catch { /* ignore */ }
  applyChrome();
  route();
});

/* ---------- demo shops (fictional, no phone number) ---------- */

const DEMO = {
  en: {
    n: 'Umm Saeed Dates & Honey',
    o: 'Umm Saeed (demo family business)',
    w: '', a: "Mezaira'a",
    s: 'Our family has grown dates in Liwa for three generations. We sell at Liwa Festival every December – now you can order from us all year round.',
    d: 'Courier to any emirate in 2–3 days · 25 AED, free over 200 AED',
    h: 'Daily 4–10 pm · Liwa Festival every December',
    m: '23.142,53.788',
    p: [
      ['Khalas dates', '70', '1 kg box', '🌴'],
      ['Sidr honey', '180', '500 g jar', '🍯'],
      ['Date paste', '35', '1 kg', '🌴'],
      ['Camel milk chocolate', '25', 'bar', '🐪'],
      ['Palm-frond basket (khoos)', '60', 'medium', '🧺'],
    ],
    demo: 1,
  },
  ar: {
    n: 'تمور وعسل أم سعيد',
    o: 'أم سعيد (مشروع عائلي تجريبي)',
    w: '', a: "Mezaira'a",
    s: 'تزرع عائلتنا التمور في ليوا منذ ثلاثة أجيال. نبيع في مهرجان ليوا كل ديسمبر، والآن يمكنكم الطلب منا طوال العام.',
    d: 'توصيل لأي إمارة خلال 2–3 أيام · 25 درهماً، ومجاني فوق 200 درهم',
    h: 'يومياً 4–10 مساءً · مهرجان ليوا كل ديسمبر',
    m: '23.142,53.788',
    p: [
      ['تمر خلاص', '70', 'علبة 1 كغ', '🌴'],
      ['عسل سدر', '180', 'برطمان 500 غ', '🍯'],
      ['معجون تمر', '35', '1 كغ', '🌴'],
      ['شوكولاتة حليب الإبل', '25', 'لوح', '🐪'],
      ['سلة خوص', '60', 'متوسطة', '🧺'],
    ],
    demo: 1,
  },
};

/* ---------- small helpers ---------- */

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('show'), 2200);
}

function readLS(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function writeLS(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch { /* ignore */ }
    ta.remove();
  }
  toast(t('toastCopied'));
}

function money(n) {
  const v = Math.round(Number(n) * 100) / 100;
  return `${Number.isInteger(v) ? v : v.toFixed(2)} ${t('aed')}`;
}

// Accepts 050 123 4567, +971 50 123 4567, 00971..., 501234567 → 971501234567
function normalizePhone(raw) {
  // Arabic-Indic digits → Latin, so sellers can type ٠٥٠…
  let d = String(raw || '').replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x660)).replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0') && d.length === 10) d = '971' + d.slice(1);
  if (d.length === 9 && d.startsWith('5')) d = '971' + d;
  return d.length >= 10 && d.length <= 15 ? d : '';
}

function shopBaseUrl() {
  return location.origin + location.pathname;
}

/* ---------- encoding the shop into the link ---------- */

function b64urlFromBytes(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function bytesFromB64url(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function pipeThrough(bytes, stream) {
  const out = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

async function encodeShop(shop) {
  const bytes = new TextEncoder().encode(JSON.stringify(shop));
  if (typeof CompressionStream === 'function') {
    try { return 'z' + b64urlFromBytes(await pipeThrough(bytes, new CompressionStream('deflate-raw'))); } catch { /* fall back */ }
  }
  return 'j' + b64urlFromBytes(bytes);
}

async function decodeShop(code) {
  const kind = code[0];
  let bytes = bytesFromB64url(code.slice(1));
  if (kind === 'z') bytes = await pipeThrough(bytes, new DecompressionStream('deflate-raw'));
  else if (kind !== 'j') throw new Error('Unknown link format');
  return cleanShop(JSON.parse(new TextDecoder().decode(bytes)));
}

function cleanShop(raw) {
  const str = (v, max) => String(v ?? '').trim().slice(0, max);
  const shop = {
    n: str(raw.n, 60),
    o: str(raw.o, 60),
    w: normalizePhone(raw.w),
    a: str(raw.a, 40),
    s: str(raw.s, 280),
    d: str(raw.d, 120),
    h: str(raw.h, 80),
    i: instaHandle(raw.i),
    m: cleanMapRef(raw.m),
    p: (Array.isArray(raw.p) ? raw.p : []).slice(0, MAX_PRODUCTS).map(p => [
      str(p[0], 50), str(p[1], 8), str(p[2], 24), ICONS.includes(p[3]) ? p[3] : '🌴',
    ]).filter(p => p[0] && Number(p[1]) > 0),
  };
  if (raw.demo) shop.demo = 1;
  // keep links short: drop empty optional fields
  ['o', 's', 'd', 'h', 'i', 'm'].forEach(k => { if (!shop[k]) delete shop[k]; });
  if (!shop.n || !shop.p.length) throw new Error('Shop is missing a name or products');
  return shop;
}

// "@my.shop", "instagram.com/my.shop/" → "my.shop"
function instaHandle(raw) {
  let s = String(raw ?? '').trim();
  const m = s.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
  if (m) s = m[1];
  s = s.replace(/^@/, '');
  return /^[A-Za-z0-9._]{1,30}$/.test(s) ? s : '';
}

// Accepts "24.1,52.7" coordinates or an https maps link; anything else is dropped.
const COORD_RE = /^(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)$/;
function cleanMapRef(raw) {
  const s = String(raw ?? '').trim().slice(0, 200);
  if (COORD_RE.test(s)) return s.replace(/\s+/g, '');
  if (/^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.apple\.com)\//i.test(s)) return s;
  return '';
}
function mapLink(ref) {
  if (!ref) return '';
  return COORD_RE.test(ref) ? `https://www.google.com/maps/search/?api=1&query=${ref}` : ref;
}
function areaMapLink(area) {
  const c = AREA_COORDS[area];
  return c ? `https://www.google.com/maps/search/?api=1&query=${c[0]},${c[1]}` : '';
}

/* ---------- saved shops (visitor) and created shops (seller) ---------- */

function getSaved() { return readLS(LS_SAVED, []); }
function isSaved(code) { return getSaved().some(s => s.code === code); }
function saveShop(shop, code) {
  const list = getSaved().filter(s => s.code !== code);
  list.unshift({ code, name: shop.n, area: shop.a, savedAt: Date.now() });
  writeLS(LS_SAVED, list.slice(0, 50));
}
function unsaveShop(code) { writeLS(LS_SAVED, getSaved().filter(s => s.code !== code)); }

function getMine() { return readLS(LS_MINE, []); }
function isMine(code) { return getMine().some(s => s.code === code); }
function rememberMine(shop, code, replacesCode) {
  const list = getMine().filter(s => s.code !== code && s.code !== replacesCode);
  list.unshift({ code, name: shop.n, area: shop.a, at: Date.now() });
  writeLS(LS_MINE, list.slice(0, 20));
  // a visitor list that pointed at the old version should follow the new one
  if (replacesCode && isSaved(replacesCode)) { unsaveShop(replacesCode); saveShop(shop, code); }
}

/* ---------- views ---------- */

function renderHome() {
  document.title = t('pageTitle');
  app.innerHTML = `
    <section class="hero">
      <div class="eyebrow">${t('heroEyebrow')}</div>
      <h1>${t('heroTitle')}</h1>
      <p>${t('heroText')}</p>
      <div class="btn-row">
        <a class="btn" href="#create">${t('btnCreate')}</a>
        <a class="btn secondary" href="#discover">${t('btnDiscover')}</a>
        <a class="btn secondary" href="#demo">${t('btnDemo')}</a>
      </div>
    </section>

    <div class="grid3">
      <a class="card link-card" href="#create">
        <div class="big">🧺</div>
        <h2>${t('cardSellTitle')}</h2>
        <p class="muted">${t('cardSellText')}</p>
      </a>
      <a class="card link-card" href="#saved">
        <div class="big">❤️</div>
        <h2>${t('cardVisitTitle')}</h2>
        <p class="muted">${t('cardVisitText')}</p>
      </a>
      <a class="card link-card" href="#discover">
        <div class="big">🗺️</div>
        <h2>${t('cardDiscoverTitle')}</h2>
        <p class="muted">${t('cardDiscoverText')}</p>
      </a>
    </div>

    <section class="card">
      <h2>${t('howTitle')}</h2>
      <ol class="steps">${t('how').map(s => `<li>${s}</li>`).join('')}</ol>
    </section>`;
}

function productRowHTML(p = ['', '', '', '🌴']) {
  return `
    <div class="product-row">
      <select class="p-icon" aria-label="${t('colIcon')}">${ICONS.map(i => `<option${i === p[3] ? ' selected' : ''}>${i}</option>`).join('')}</select>
      <input class="p-name" placeholder="${esc(t('phPName'))}" maxlength="50" value="${esc(p[0])}" aria-label="${t('colName')}">
      <input class="p-price" type="number" inputmode="decimal" min="1" step="0.5" placeholder="${t('phPrice')}" value="${esc(p[1])}" aria-label="${t('colPrice')}">
      <input class="p-unit" placeholder="${esc(t('phUnit'))}" maxlength="24" value="${esc(p[2])}" aria-label="${t('colUnit')}">
      <button type="button" class="icon-btn p-remove" title="${t('removeProduct')}" aria-label="${t('removeProduct')}">✕</button>
    </div>`;
}

// editing = { code } when changing an existing shop, otherwise null
function renderBuilder(initial, editing) {
  document.title = `${t(editing ? 'editTitle' : 'createTitle')} – ${t('brand')}`;
  const d = initial || readLS(LS_DRAFT, null) || { n: '', o: '', w: '', a: 'Liwa', s: '', d: '', p: [['', '', '', '🌴']] };
  if (!d.p || !d.p.length) d.p = [['', '', '', '🌴']];

  app.innerHTML = `
    <h1>${t(editing ? 'editTitle' : 'createTitle')}</h1>
    <p class="muted">${t(editing ? 'editSub' : 'createSub')}</p>

    <form id="shopForm" class="card" novalidate>
      <label for="f-n">${t('fShop')}</label>
      <input id="f-n" maxlength="60" required placeholder="${esc(t('phShop'))}" value="${esc(d.n)}">

      <label for="f-o">${t('fOwner')}</label>
      <input id="f-o" maxlength="60" placeholder="${esc(t('phOwner'))}" value="${esc(d.o)}">

      <label for="f-w">${t('fWhats')}</label>
      <input id="f-w" inputmode="tel" dir="ltr" placeholder="${t('phWhats')}" value="${esc(d.w)}">
      <div class="hint">${t('hWhats')}</div>

      <label for="f-a">${t('fArea')}</label>
      <select id="f-a">${Object.keys(AREAS).map(a => `<option value="${esc(a)}"${a === d.a ? ' selected' : ''}>${esc(areaLabel(a))}</option>`).join('')}</select>

      <label for="f-s">${t('fStory')}</label>
      <textarea id="f-s" maxlength="280" placeholder="${esc(t('phStory'))}">${esc(d.s)}</textarea>

      <label for="f-d">${t('fDelivery')}</label>
      <input id="f-d" maxlength="120" placeholder="${esc(t('phDelivery'))}" value="${esc(d.d)}">
      <div class="hint">${t('hDelivery')}</div>

      <label for="f-h">${t('fHours')}</label>
      <input id="f-h" maxlength="80" placeholder="${esc(t('phHours'))}" value="${esc(d.h)}">

      <label for="f-m">${t('fLoc')}</label>
      <input id="f-m" maxlength="200" dir="ltr" placeholder="${esc(t('phLoc'))}" value="${esc(d.m)}">
      <div class="btn-row" style="margin-top:6px">
        <button type="button" class="btn secondary" id="useLoc">${t('useLoc')}</button>
      </div>
      <div class="hint">${t('hLoc')}</div>

      <label for="f-i">${t('fInsta')}</label>
      <input id="f-i" maxlength="60" dir="ltr" placeholder="${t('phInsta')}" value="${esc(d.i ? '@' + d.i : '')}">

      <label>${t('fProducts')} <span class="muted small">(${t('upTo')})</span></label>
      <div class="product-head"><span>${t('colIcon')}</span><span>${t('colName')}</span><span>${t('colPrice')}</span><span class="unit">${t('colUnit')}</span><span></span></div>
      <div id="productRows">${d.p.map(productRowHTML).join('')}</div>
      <button type="button" class="btn secondary" id="addProduct">${t('addProduct')}</button>

      <div id="formError" class="error" role="alert"></div>
      <div class="btn-row">
        <button class="btn block" type="submit">${t(editing ? 'submitEdit' : 'submitCreate')}</button>
        ${editing ? `<a class="btn secondary block" href="#shop/${editing.code}">${t('cancelEdit')}</a>` : ''}
      </div>
    </form>

    <div id="result"></div>`;

  const form = document.getElementById('shopForm');
  const rows = document.getElementById('productRows');
  const addBtn = document.getElementById('addProduct');
  const syncAdd = () => { addBtn.disabled = rows.children.length >= MAX_PRODUCTS; };
  syncAdd();

  const readForm = () => ({
    n: document.getElementById('f-n').value,
    o: document.getElementById('f-o').value,
    w: document.getElementById('f-w').value,
    a: document.getElementById('f-a').value,
    s: document.getElementById('f-s').value,
    d: document.getElementById('f-d').value,
    h: document.getElementById('f-h').value,
    m: document.getElementById('f-m').value,
    i: document.getElementById('f-i').value,
    p: [...rows.querySelectorAll('.product-row')].map(r => [
      r.querySelector('.p-name').value.trim(),
      r.querySelector('.p-price').value.trim(),
      r.querySelector('.p-unit').value.trim(),
      r.querySelector('.p-icon').value,
    ]),
  });

  // keep a new seller's work if they switch language or close the page
  if (!editing) form.addEventListener('input', () => writeLS(LS_DRAFT, readForm()));

  document.getElementById('useLoc').addEventListener('click', () => {
    if (!navigator.geolocation) { toast(t('locFail')); return; }
    navigator.geolocation.getCurrentPosition(pos => {
      const f = document.getElementById('f-m');
      f.value = `${pos.coords.latitude.toFixed(5)},${pos.coords.longitude.toFixed(5)}`;
      f.dispatchEvent(new Event('input', { bubbles: true }));
      toast(t('locOk'));
    }, () => toast(t('locFail')), { enableHighAccuracy: true, timeout: 10000 });
  });

  addBtn.addEventListener('click', () => {
    if (rows.children.length >= MAX_PRODUCTS) return;
    rows.insertAdjacentHTML('beforeend', productRowHTML());
    rows.lastElementChild.querySelector('.p-name').focus();
    syncAdd();
  });
  rows.addEventListener('click', e => {
    if (!e.target.closest('.p-remove')) return;
    if (rows.children.length === 1) { rows.firstElementChild.querySelectorAll('input').forEach(i => { i.value = ''; }); return; }
    e.target.closest('.product-row').remove();
    syncAdd();
    if (!editing) writeLS(LS_DRAFT, readForm());
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const err = document.getElementById('formError');
    err.textContent = '';
    const raw = readForm();

    if (!raw.n.trim()) { err.textContent = t('errName'); document.getElementById('f-n').focus(); return; }
    if (!normalizePhone(raw.w)) { err.textContent = t('errPhone'); document.getElementById('f-w').focus(); return; }
    if (!raw.p.some(p => p[0] && Number(p[1]) > 0)) { err.textContent = t('errProducts'); return; }
    if (raw.m.trim() && !cleanMapRef(raw.m)) { err.textContent = t('errLoc'); document.getElementById('f-m').focus(); return; }

    let shop;
    try { shop = cleanShop(raw); } catch { err.textContent = t('errProducts'); return; }
    const code = await encodeShop(shop);
    if (code.length > 2000) { err.textContent = t('errLong'); return; }
    rememberMine(shop, code, editing && editing.code);
    if (!editing) writeLS(LS_DRAFT, null);
    renderResult(shop, code, !!editing);
  });
}

function makeQR(el, text, size) {
  el.innerHTML = '';
  if (typeof QRCode !== 'function') {
    el.innerHTML = `<p class="error">${t('qrFail')}</p>`;
    return;
  }
  try {
    new QRCode(el, { text, width: size, height: size, correctLevel: QRCode.CorrectLevel.L });
  } catch {
    el.innerHTML = `<p class="error">${t('errLong')}</p>`;
  }
}

function renderResult(shop, code, updated) {
  const url = `${shopBaseUrl()}#shop/${code}`;
  const box = document.getElementById('result');
  box.innerHTML = `
    <section class="card result">
      <h2>${t(updated ? 'updatedTitle' : 'readyTitle')}</h2>
      <p class="muted">${t('readyText')}</p>
      ${updated ? `<p class="notice">${t('editNote')}</p>` : ''}
      <label for="shopUrl">${t('yourLink')}</label>
      <input id="shopUrl" readonly dir="ltr" value="${esc(url)}">
      <div class="qr-box" id="qr"></div>
      <div class="btn-row">
        <a class="btn" href="#shop/${code}">${t('openShop')}</a>
        <button class="btn secondary" id="copyLink" type="button">${t('copyLink')}</button>
        <button class="btn secondary" id="printPoster" type="button">${t('printPoster')}</button>
        <a class="btn whatsapp" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t('shareText')(shop.n, url))}">${t('shareWA')}</a>
      </div>
      ${sellerToolsHTML()}
    </section>
    <div id="poster">
      <h1>${esc(shop.n)}</h1>
      <p>Enjoyed our products at Liwa Festival?<br><strong>Scan to order again from home – by WhatsApp.</strong></p>
      <p dir="rtl" lang="ar">أعجبتك منتجاتنا في مهرجان ليوا؟<br><strong>امسح الرمز لتطلب مجدداً من بيتك – عبر واتساب.</strong></p>
      <div class="poster-qr" id="posterQr"></div>
      <p>🌴 Dhafra Souq · سوق الظفرة · ${esc(shop.a)}, Al Dhafra</p>
    </div>`;
  makeQR(document.getElementById('qr'), url, 220);
  makeQR(document.getElementById('posterQr'), url, 380);
  document.getElementById('copyLink').addEventListener('click', () => copyText(url));
  document.getElementById('printPoster').addEventListener('click', () => window.print());
  bindSellerTools(shop, url);
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- seller tools ---------- */

function sellerToolsHTML() {
  return `
    <div class="seller-tools">
      <h3>${t('sellerTools')}</h3>
      <div class="btn-row" style="margin-top:6px">
        <button class="btn secondary" type="button" id="announceBtn">${t('announce')}</button>
        <button class="btn secondary" type="button" id="listBtn">${t('listMe')}</button>
      </div>
      <p class="hint">${t('listMeHelp')}</p>
    </div>`;
}

function bindSellerTools(shop, url) {
  document.getElementById('announceBtn').addEventListener('click', () => showAnnounce(shop, url));
  document.getElementById('listBtn').addEventListener('click', () => {
    const text = `Please list my shop in Dhafra Souq Discover.\nShop: ${shop.n}\nArea: ${shop.a}\nLink: ${url}`;
    const href = LISTING_WHATSAPP
      ? `https://wa.me/${LISTING_WHATSAPP}?text=${encodeURIComponent(text)}`
      : `${LISTING_ISSUE_URL}?title=${encodeURIComponent('List my shop: ' + shop.n)}&body=${encodeURIComponent(text)}`;
    window.open(href, '_blank', 'noopener');
  });
}

function showAnnounce(shop, url) {
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="anTitle">
      <h2 id="anTitle">${t('announceTitle')}</h2>
      <p class="muted small">${t('announceHelp')}</p>
      <textarea id="anText" style="min-height:170px">${esc(t('announceDefault')(shop.n, url))}</textarea>
      <div class="btn-row">
        <button class="btn whatsapp" type="button" id="anSend">${t('send')}</button>
        <button class="btn secondary" type="button" id="anClose">${t('close')}</button>
      </div>
    </div>`;
  document.body.appendChild(bg);
  const close = () => bg.remove();
  bg.addEventListener('click', e => { if (e.target === bg) close(); });
  bg.querySelector('#anClose').addEventListener('click', close);
  bg.querySelector('#anSend').addEventListener('click', () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(bg.querySelector('#anText').value)}`, '_blank', 'noopener');
    close();
  });
}

function buildOrderMessage(shop, cart, buyer) {
  const lines = [];
  let total = 0;
  shop.p.forEach((p, i) => {
    const q = cart[i] || 0;
    if (!q) return;
    const sub = q * Number(p[1]);
    total += sub;
    lines.push(`• ${q} × ${p[0]}${p[2] ? ` (${p[2]})` : ''} = ${money(sub)}`);
  });
  return [
    t('msgHello'),
    `${t('msgShop')}: ${shop.n}`,
    '',
    ...lines,
    '',
    `${t('msgTotal')}: ${money(total)}`,
    `${t('msgName')}: ${buyer.name || '-'}`,
    `${t('msgDeliver')}: ${emirateLabel(buyer.emirate)}${buyer.note ? ` – ${buyer.note}` : ''}`,
  ].join('\n');
}

function renderShop(shop, code) {
  document.title = `${shop.n} – ${t('brand')}`;
  const cart = new Array(shop.p.length).fill(0);
  const isDemo = !!shop.demo;
  const mine = !isDemo && isMine(code);

  app.innerHTML = `
    <section class="shop-header">
      <div>${isDemo ? `<span class="badge demo">${t('demoBadge')}</span>` : ''}<span class="badge">📍 ${esc(areaLabel(shop.a || 'Al Dhafra'))}</span></div>
      <h1 style="margin-top:10px">${esc(shop.n)}</h1>
      ${shop.o ? `<p style="margin:0;opacity:.9">${t('by')} ${esc(shop.o)}</p>` : ''}
    </section>

    ${shop.s ? `<section class="card"><p style="margin:0">${esc(shop.s)}</p></section>` : ''}
    ${(shop.d || shop.h || shop.m || shop.i) ? `
      <section class="card info-list">
        ${shop.d ? `<div>🚚 ${esc(shop.d)}</div>` : ''}
        ${shop.h ? `<div>🕒 <strong>${t('hoursLabel')}:</strong> ${esc(shop.h)}</div>` : ''}
        ${shop.m ? `<div>📍 <a href="${esc(mapLink(shop.m))}" target="_blank" rel="noopener">${t('visitUs')} – ${t('directions')}</a></div>` : ''}
        ${shop.i ? `<div>📷 <a href="https://instagram.com/${esc(shop.i)}" target="_blank" rel="noopener" dir="ltr">@${esc(shop.i)}</a></div>` : ''}
      </section>` : ''}

    <div class="btn-row" style="margin-bottom:14px">
      <button class="btn secondary" id="saveBtn" type="button"></button>
      <button class="btn secondary" id="shareBtn" type="button">${t('shareShop')}</button>
      ${mine ? `<a class="btn secondary" href="#edit/${code}">${t('editShop')}</a>` : ''}
    </div>
    ${mine ? `<section class="card">${sellerToolsHTML()}<p class="hint">${t('sellerNote')}</p></section>` : ''}

    <h2>${t('productsTitle')}</h2>
    <div class="products">
      ${shop.p.map((p, i) => `
        <div class="product">
          <div class="emoji">${p[3]}</div>
          <div>
            <div class="name">${esc(p[0])}</div>
            <div class="meta">${money(p[1])}${p[2] ? ` · ${esc(p[2])}` : ''}</div>
          </div>
          <div class="stepper" dir="ltr">
            <button type="button" data-i="${i}" data-d="-1" aria-label="− ${esc(p[0])}">−</button>
            <span class="qty" id="q${i}">0</span>
            <button type="button" data-i="${i}" data-d="1" aria-label="+ ${esc(p[0])}">+</button>
          </div>
        </div>`).join('')}
    </div>

    <section class="card" style="margin-top:14px">
      <h2>${t('yourDetails')}</h2>
      <label for="b-name">${t('bName')}</label>
      <input id="b-name" maxlength="40" placeholder="${esc(t('phBName'))}">
      <label for="b-em">${t('bEmirate')}</label>
      <select id="b-em">${Object.keys(EMIRATES).map(e => `<option value="${esc(e)}">${esc(emirateLabel(e))}</option>`).join('')}</select>
      <label for="b-note">${t('bNote')}</label>
      <input id="b-note" maxlength="80" placeholder="${esc(t('phBNote'))}">
    </section>

    <div class="cartbar">
      <div class="inner">
        <div><div class="muted small">${t('total')}</div><div class="total" id="total">${money(0)}</div></div>
        <button class="btn whatsapp" id="orderBtn" type="button" disabled>${t('orderWA')}</button>
      </div>
    </div>`;

  const saveBtn = document.getElementById('saveBtn');
  const paintSave = () => { saveBtn.textContent = isSaved(code) ? t('savedShop') : t('saveShop'); };
  paintSave();
  saveBtn.addEventListener('click', () => {
    if (isSaved(code)) { unsaveShop(code); toast(t('toastRemoved')); }
    else { saveShop(shop, code); toast(t('toastSaved')); }
    paintSave();
  });

  const shareUrl = code === 'demo' ? `${shopBaseUrl()}#demo` : `${shopBaseUrl()}#shop/${code}`;
  document.getElementById('shareBtn').addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({ title: shop.n, url: shareUrl }); return; } catch { /* cancelled */ }
    }
    copyText(shareUrl);
  });

  if (mine) bindSellerTools(shop, shareUrl);

  const totalEl = document.getElementById('total');
  const orderBtn = document.getElementById('orderBtn');
  app.querySelector('.products').addEventListener('click', e => {
    const b = e.target.closest('button[data-i]');
    if (!b) return;
    const i = Number(b.dataset.i);
    cart[i] = Math.max(0, Math.min(99, cart[i] + Number(b.dataset.d)));
    document.getElementById(`q${i}`).textContent = cart[i];
    const total = cart.reduce((sum, q, k) => sum + q * Number(shop.p[k][1]), 0);
    totalEl.textContent = money(total);
    orderBtn.disabled = total === 0;
  });

  orderBtn.addEventListener('click', () => {
    const buyer = {
      name: document.getElementById('b-name').value.trim(),
      emirate: document.getElementById('b-em').value,
      note: document.getElementById('b-note').value.trim(),
    };
    const msg = buildOrderMessage(shop, cart, buyer);
    saveShop(shop, code); paintSave(); // ordering also keeps the shop in "My shops"
    if (isDemo || !shop.w) { showPreview(msg); return; }
    window.open(`https://wa.me/${shop.w}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });
}

function showPreview(msg) {
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="pvTitle">
      <h2 id="pvTitle">${t('previewTitle')}</h2>
      <p class="muted small">${t('previewText')}</p>
      <div class="msg-preview">${esc(msg)}</div>
      <div class="btn-row">
        <a class="btn whatsapp" href="#create">${t('createReal')}</a>
        <button class="btn secondary" type="button" id="pvClose">${t('close')}</button>
      </div>
    </div>`;
  document.body.appendChild(bg);
  const close = () => bg.remove();
  bg.addEventListener('click', e => { if (e.target === bg) close(); });
  bg.querySelector('#pvClose').addEventListener('click', close);
  bg.querySelector('a').addEventListener('click', close);
}

function renderSaved() {
  document.title = `${t('navSaved')} – ${t('brand')}`;
  const list = getSaved();
  const mine = getMine();
  const date = ts => new Date(ts).toLocaleDateString(lang === 'ar' ? 'ar-AE' : 'en-GB');
  app.innerHTML = `
    <h1>${t('savedTitle')}</h1>
    <p class="muted">${t('savedSub')}</p>
    ${list.length ? list.map(s => `
      <div class="card saved-item">
        <div>
          <div style="font-weight:600">${esc(s.name)}</div>
          <div class="muted small">📍 ${esc(areaLabel(s.area || 'Al Dhafra'))} · ${t('savedOn')} ${date(s.savedAt)}</div>
        </div>
        <a class="btn" href="${s.code === 'demo' ? '#demo' : `#shop/${esc(s.code)}`}">${t('orderAgain')}</a>
      </div>`).join('') : `
      <div class="card">
        <p>${t('noSaved')}</p>
        <p class="muted small">${t('noSavedHint')}</p>
        <a class="btn secondary" href="#demo">${t('openDemo')}</a>
      </div>`}
    ${mine.length ? `
      <h2 style="margin-top:22px">${t('mineTitle')}</h2>
      ${mine.map(s => `
        <div class="card saved-item">
          <div>
            <div style="font-weight:600">${esc(s.name)}</div>
            <div class="muted small">📍 ${esc(areaLabel(s.area || 'Al Dhafra'))} · ${date(s.at)}</div>
          </div>
          <div class="btn-row" style="margin:0">
            <a class="btn secondary" href="#shop/${esc(s.code)}">${t('mineOpen')}</a>
            <a class="btn" href="#edit/${esc(s.code)}">${t('mineEdit')}</a>
          </div>
        </div>`).join('')}` : ''}`;
}

function renderError() {
  app.innerHTML = `
    <div class="card">
      <h1>${t('brokenTitle')}</h1>
      <p class="muted">${t('brokenText')}</p>
      <a class="btn" href="#">${t('goHome')}</a>
    </div>`;
}

/* ---------- discover (directory + map) ---------- */

let directory = null;
async function loadDirectory() {
  if (directory) return directory;
  const r = await fetch('shops.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('directory');
  directory = ((await r.json()).shops || []).filter(x => x && x.code && x.n);
  return directory;
}

let leafletPromise = null;
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (!leafletPromise) {
    leafletPromise = new Promise((resolve, reject) => {
      const base = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/';
      const css = document.createElement('link');
      css.rel = 'stylesheet'; css.href = base + 'leaflet.min.css';
      document.head.appendChild(css);
      const js = document.createElement('script');
      js.src = base + 'leaflet.min.js';
      js.onload = () => resolve(window.L);
      js.onerror = () => { leafletPromise = null; reject(new Error('leaflet')); };
      document.head.appendChild(js);
      setTimeout(() => reject(new Error('timeout')), 12000);
    });
  }
  return leafletPromise;
}

let discMap = null;

async function renderDiscover() {
  document.title = `${t('discTitle')} – ${t('brand')}`;
  if (discMap) { discMap.remove(); discMap = null; }
  const cats = t('cats');
  app.innerHTML = `
    <h1>${t('discTitle')}</h1>
    <p class="muted">${t('discSub')}</p>
    <p class="notice">${t('discSim')}</p>
    <div class="filters">
      <input id="dq" type="search" placeholder="${esc(t('discSearch'))}" aria-label="${esc(t('discSearch'))}">
      <select id="da" aria-label="${t('fArea')}"><option value="">${t('allAreas')}</option>${Object.keys(AREAS).map(a => `<option value="${esc(a)}">${esc(areaLabel(a))}</option>`).join('')}</select>
      <select id="dc" aria-label="${t('allCats')}"><option value="">${t('allCats')}</option>${Object.keys(cats).map(c => `<option value="${c}">${esc(cats[c])}</option>`).join('')}</select>
    </div>
    <div id="map" class="map" role="region" aria-label="Map"></div>
    <div id="discList" class="disc-list"></div>`;

  let shops;
  try { shops = await loadDirectory(); } catch { shops = []; }
  if (location.hash !== '#discover') return; // user moved on while loading

  const listEl = document.getElementById('discList');
  const mapEl = document.getElementById('map');
  let markers = [];

  // spread shops that share a town so their dots don't overlap
  const perArea = {};
  const pos = shops.map(s => {
    const c = AREA_COORDS[s.a] || AREA_COORDS['Other – Al Dhafra'];
    const k = perArea[s.a] = (perArea[s.a] || 0) + 1;
    const ang = k * 2.4, r = (k - 1) * 0.02;
    return [c[0] + r * Math.sin(ang), c[1] + r * Math.cos(ang)];
  });

  const card = s => `
    <div class="card disc-card">
      <div class="disc-top">
        <div>
          <div class="disc-name">${esc(lang === 'ar' && s.ar ? s.ar : s.n)}</div>
          ${s.ar ? `<div class="muted small">${esc(lang === 'ar' ? s.n : s.ar)}</div>` : ''}
        </div>
        ${s.sample ? `<span class="pill">${t('sample')}</span>` : ''}
      </div>
      <div class="muted small">📍 ${esc(areaLabel(s.a))} · ${esc(cats[s.cat] || '')}</div>
      ${s.tags ? `<div class="small" style="margin-top:4px">${esc(s.tags)}</div>` : ''}
      <div class="btn-row">
        <a class="btn" href="#shop/${esc(s.code)}">${t('openShopBtn')}</a>
        ${areaMapLink(s.a) ? `<a class="btn secondary" target="_blank" rel="noopener" href="${areaMapLink(s.a)}">${t('directions')}</a>` : ''}
      </div>
    </div>`;

  const apply = () => {
    const q = document.getElementById('dq').value.trim().toLowerCase();
    const a = document.getElementById('da').value;
    const c = document.getElementById('dc').value;
    const show = shops.map((s, i) => {
      const hay = `${s.n} ${s.ar || ''} ${s.tags || ''} ${s.a} ${areaLabel(s.a)} ${cats[s.cat] || ''}`.toLowerCase();
      return (!q || hay.includes(q)) && (!a || s.a === a) && (!c || s.cat === c) ? i : -1;
    }).filter(i => i >= 0);
    listEl.innerHTML = show.length ? show.map(i => card(shops[i])).join('') : `<div class="card muted">${t('discNone')}</div>`;
    if (discMap) {
      markers.forEach((m, i) => { if (show.includes(i)) m.addTo(discMap); else m.remove(); });
      if (show.length) discMap.fitBounds(show.map(i => pos[i]), { padding: [30, 30], maxZoom: 11 });
    }
  };
  ['dq', 'da', 'dc'].forEach(id => document.getElementById(id).addEventListener('input', apply));
  apply();

  try {
    const L = await loadLeaflet();
    if (!document.body.contains(mapEl)) return;
    discMap = L.map(mapEl, { scrollWheelZoom: false }).setView([23.75, 52.9], 8);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18, attribution: '&copy; OpenStreetMap contributors',
    }).addTo(discMap);
    markers = shops.map((s, i) => L.circleMarker(pos[i], {
      radius: 9, color: '#6b3e1f', weight: 2, fillColor: '#0f766e', fillOpacity: 0.85,
    }).bindPopup(`<strong>${esc(lang === 'ar' && s.ar ? s.ar : s.n)}</strong><br>${esc(areaLabel(s.a))}<br><a href="#shop/${esc(s.code)}">${t('openShopBtn')}</a>`));
    apply();
  } catch {
    mapEl.classList.add('map-fail');
    mapEl.textContent = t('discMapFail');
  }
}

/* ---------- router ---------- */

async function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  window.scrollTo(0, 0);
  if (!h) return renderHome();
  if (h === 'create') return renderBuilder(null, null);
  if (h === 'saved') return renderSaved();
  if (h === 'discover') return renderDiscover();
  if (h === 'demo') return renderShop(DEMO[lang], 'demo');
  if (h.startsWith('shop/') || h.startsWith('edit/')) {
    const code = h.slice(5);
    let shop;
    try { shop = await decodeShop(code); } catch { return renderError(); }
    return h.startsWith('edit/') ? renderBuilder(shop, { code }) : renderShop(shop, code);
  }
  return renderHome();
}

applyChrome();
window.addEventListener('hashchange', route);
route();
