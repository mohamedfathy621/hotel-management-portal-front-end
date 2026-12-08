export interface LocalizedString {
  en: string;
  ar: string;
}

export type Language = keyof LocalizedString;

export const strings = {
  // Navigation
  home: { en: "Home", ar: "الرئيسية" },
  hotel: { en: "Hotel", ar: "الفندق" },

  // General
  logo: { en: "Logo", ar: "الشعار" },
  title: { en: "Title", ar: "العنوان" },
  noResultsFound: { en: "No Results Found", ar: "لا توجد نتائج" },
  noDataFound: { en: "no data found", ar: "لا توجد بيانات" },

  // Login
  loginTitle: { en: "LOGIN", ar: "تسجيل الدخول" },
  userName: { en: "User Name", ar: "اسم المستخدم" },
  password: { en: "Password", ar: "كلمة المرور" },
  login: { en: "Login", ar: "دخول" },
  rememberMe: { en: "Remember me", ar: "تذكرني" },

  email: { en: "Email", ar: "البريد الإلكتروني" },

  // Data table
  loadDataError: {
    en: "Could not load the data. Please try again.",
    ar: "تعذر تحميل البيانات. يرجى المحاولة مرة أخرى.",
  },
  actions: { en: "Actions", ar: "الإجراءات" },

  // Common actions
  save: { en: "Save", ar: "حفظ" },
  cancel: { en: "Cancel", ar: "إلغاء" },
  create: { en: "Create", ar: "إنشاء" },
  edit: { en: "Edit", ar: "تعديل" },
  delete: { en: "Delete", ar: "حذف" },
  close: { en: "Close", ar: "إغلاق" },
  confirm: { en: "Confirm", ar: "تأكيد" },
  pleaseWait: { en: "Please wait…", ar: "يرجى الانتظار…" },
  areYouSure: { en: "Are you sure?", ar: "هل أنت متأكد؟" },
  deleteConfirmMessage: {
    en: "This action cannot be undone.",
    ar: "لا يمكن التراجع عن هذا الإجراء.",
  },

  // Pagination
  previous: { en: "Previous", ar: "السابق" },
  next: { en: "Next", ar: "التالي" },

  // Auth, layout & users
  dashboard: { en: "Dashboard", ar: "لوحة التحكم" },
  users: { en: "Users", ar: "المستخدمون" },
  myStay: { en: "My stay", ar: "إقامتي" },
  logout: { en: "Log out", ar: "تسجيل الخروج" },
  stubMode: { en: "Demo data", ar: "بيانات تجريبية" },
  stubLoginHint: { en: "Demo mode — admin@hotel.local / Admin@12345 or guest@hotel.local / Guest@1234", ar: "الوضع التجريبي — admin@hotel.local / Admin@12345 أو guest@hotel.local / Guest@1234" },
  stubOtpHint: { en: "(Demo mode: the code is 123456.)", ar: "(الوضع التجريبي: الرمز هو 123456.)" },
  welcomeBack: { en: "Welcome back", ar: "مرحبًا بعودتك" },
  staffPortalSubtitle: { en: "Hotel management portal", ar: "بوابة إدارة الفندق" },
  guestPortalSubtitle: { en: "Your stay at a glance", ar: "إقامتك في لمحة" },
  welcomeGuest: { en: "Welcome", ar: "مرحبًا" },
  accessUntil: { en: "Your guest access is valid until", ar: "صلاحية دخولك كضيف سارية حتى" },
  activateTitle: { en: "Activate your guest account", ar: "تفعيل حساب الضيف" },
  activateHint: { en: "Enter the 6-digit code from your email and choose a password.", ar: "أدخل الرمز المكون من 6 أرقام من بريدك الإلكتروني واختر كلمة مرور." },
  inviteId: { en: "Invitation ID", ar: "معرّف الدعوة" },
  otpCode: { en: "Code", ar: "الرمز" },
  confirmPassword: { en: "Confirm password", ar: "تأكيد كلمة المرور" },
  passwordsDontMatch: { en: "Passwords do not match", ar: "كلمتا المرور غير متطابقتين" },
  passwordRules: { en: "At least 8 characters, with a letter and a number.", ar: "8 أحرف على الأقل، تحتوي على حرف ورقم." },
  activate: { en: "Activate", ar: "تفعيل" },
  deactivate: { en: "Deactivate", ar: "إلغاء التفعيل" },
  accountReady: { en: "Your account is ready!", ar: "حسابك جاهز!" },
  goToPortal: { en: "Go to my portal", ar: "الذهاب إلى بوابتي" },
  sessionExpired: { en: "Your session has expired. Please log in again.", ar: "انتهت جلستك. يرجى تسجيل الدخول مرة أخرى." },
  pageNotFound: { en: "Page not found", ar: "الصفحة غير موجودة" },
  backHome: { en: "Back to home", ar: "العودة إلى الرئيسية" },
  name: { en: "Name", ar: "الاسم" },
  role: { en: "Role", ar: "الدور" },
  status: { en: "Status", ar: "الحالة" },
  active: { en: "Active", ar: "نشط" },
  inactive: { en: "Inactive", ar: "غير نشط" },
  createdAt: { en: "Created", ar: "تاريخ الإنشاء" },
  registerUser: { en: "Register user", ar: "تسجيل مستخدم" },
  findUser: { en: "Find a user by ID", ar: "البحث عن مستخدم بالمعرّف" },
  userId: { en: "User ID", ar: "معرّف المستخدم" },
  find: { en: "Find", ar: "بحث" },
  userRegistered: { en: "User registered", ar: "تم تسجيل المستخدم" },
  userUpdated: { en: "User updated", ar: "تم تحديث المستخدم" },
  usersSubtitle: { en: "Register staff accounts and manage their access.", ar: "تسجيل حسابات الموظفين وإدارة صلاحياتهم." },
  usersTableLabel: { en: "Users in this session", ar: "المستخدمون في هذه الجلسة" },
  usersEmptyHint: { en: "Register or look up a user to see them here.", ar: "سجّل مستخدمًا أو ابحث عنه ليظهر هنا." },
  roleAdmin: { en: "Admin", ar: "مسؤول النظام" },
  roleManager: { en: "Manager", ar: "مدير" },
  roleStaff: { en: "Staff", ar: "موظف" },
  roleClient: { en: "Guest", ar: "ضيف" },
} satisfies Record<string, LocalizedString>;

export type StringKey = keyof typeof strings;
