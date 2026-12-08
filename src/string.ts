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

  // Data table
  loadMembersError: {
    en: "Could not load the members. Please try again.",
    ar: "تعذر تحميل الأعضاء. يرجى المحاولة مرة أخرى.",
  },

  // Pagination
  previous: { en: "Previous", ar: "السابق" },
  next: { en: "Next", ar: "التالي" },
} satisfies Record<string, LocalizedString>;

export type StringKey = keyof typeof strings;
