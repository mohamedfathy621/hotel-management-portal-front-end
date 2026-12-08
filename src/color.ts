// Central color tokens for all components.
//
// NOTE: Tailwind generates CSS by scanning source files for complete class
// names, so every value here must stay a full literal class string
// (e.g. "bg-[#1E104E]"). Never build these from pieces like `bg-[${hex}]`.
//
// Brand colors: primary #1E104E, secondary #450693.

export const colors = {
  spinner: {
    track: "border-gray-300",
    indicator: "border-t-[#1E104E]",
    text: "text-gray-500",
  },

  button: {
    primary:
      "bg-[#1E104E] text-white hover:text-[#1E104E] hover:bg-white hover:border-[#1E104E] disabled:hover:bg-[#1E104E] disabled:hover:text-white",
    secondary:
      "bg-[#450693] text-white hover:text-[#450693] hover:bg-white hover:border-[#450693] disabled:hover:bg-[#450693] disabled:hover:text-white",
    dark: "bg-black text-white hover:text-black hover:bg-white hover:border-black disabled:hover:bg-black disabled:hover:text-white",
    cancel:
      "bg-rose-600 text-white hover:text-rose-600 hover:bg-white hover:border-rose-600 disabled:hover:bg-rose-600 disabled:hover:text-white disabled:hover:border-current",
    light:
      "bg-white text-[#450693] hover:text-black hover:bg-white hover:border-black disabled:hover:text-[#450693] disabled:hover:border-current",
  },

  dialouge: {
    overlay: "bg-black/40",
    window: "bg-white border-slate-500",
    closeIcon: "text-slate-500",
  },

  input: {
    background: "bg-white",
    lockedBackground: "bg-black/30",
    border: "border-gray-300",
    focus: "focus:border-[#1E104E]",
    focusWithin: "focus-within:border-[#1E104E]",
    icon: "text-gray-500",
    checkbox: "border-[#1E104E] bg-white peer-checked:bg-[#1E104E]",
    checkMarkStroke: "white",
  },

  dropDown: {
    menu: "border-slate-500 bg-white",
    emptyText: "text-slate-600",
    optionHover: "hover:bg-slate-300",
  },

  successScreen: {
    title: "text-[#1E104E]",
  },

  loginForm: {
    title: "text-slate-700",
  },

  contentContainer: {
    dim: "bg-black/50",
    gradient: "from-[#F8FAFC] to-[#EFF6FF]",
  },

  dataTable: {
    container: "bg-white border-slate-600",
    error: "text-rose-600",
    title: "text-slate-800",
    emptyText: "text-slate-600",
    tableBorder: "border-slate-300",
    tableText: "text-slate-600",
    header: "bg-slate-400",
    divider: "divide-slate-300",
    rowHover: "hover:bg-emerald-400",
  },

  pagination: {
    page: "bg-slate-300 text-slate-600",
    activePage: "bg-emerald-300 text-emerald-600",
  },

  navBar: {
    userName: "text-slate-800",
    userRole: "text-slate-500",
    background: "bg-white",
    transparent: "bg-transparent",
    desktopBackground: "lg:bg-white",
  },

  notification: {
    success: "bg-emerald-50 border-emerald-500 text-emerald-800",
    error: "bg-rose-50 border-rose-500 text-rose-800",
    info: "bg-indigo-50 border-[#450693] text-[#1E104E]",
  },

  badge: {
    success: "bg-emerald-100 text-emerald-700",
    warning: "bg-amber-100 text-amber-700",
    danger: "bg-rose-100 text-rose-700",
    info: "bg-indigo-100 text-[#450693]",
    neutral: "bg-slate-200 text-slate-700",
  },

  pageHeader: {
    title: "text-slate-800",
    subtitle: "text-slate-500",
  },

  iconButton: {
    default: "text-slate-600 hover:bg-slate-200",
    primary: "text-[#450693] hover:bg-indigo-100",
    danger: "text-rose-600 hover:bg-rose-100",
  },

  quantity: {
    container: "border-slate-300 divide-slate-200 bg-white",
    active: "text-[#1E104E]",
  },

  chat: {
    panel: "bg-white border-slate-300",
    divider: "border-slate-200",
    mine: "bg-[#1E104E] text-white",
    theirs: "bg-slate-100 text-slate-800",
    meta: "text-slate-400",
    item: "hover:bg-slate-100",
    itemSelected: "bg-indigo-50 border-l-4 border-[#450693]",
  },

  card: {
    container: "bg-white border-slate-300",
    hover: "hover:border-[#450693] hover:bg-indigo-50",
    icon: "text-[#450693]",
    title: "text-slate-700",
    value: "text-[#1E104E]",
  },

  form: {
    error: "text-rose-600",
    hint: "text-slate-500",
    sectionTitle: "text-slate-700",
  },

  sideMenu: {
    background: "bg-[#1E104E]",
    option: "text-white",
    activeOption: "bg-white text-[#1E104E]",
    optionHover: "hover:bg-white hover:text-[#1E104E]",
  },
} as const;
