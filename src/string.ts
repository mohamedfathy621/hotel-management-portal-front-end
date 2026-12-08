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
} satisfies Record<string, LocalizedString>;

export type StringKey = keyof typeof strings;
