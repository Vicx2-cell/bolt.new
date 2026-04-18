import type { TranslationKey } from "./en";

export const pidgin: Partial<Record<TranslationKey, string>> = {
  // App
  app_name: "DILL",
  app_tagline: "Your daily money book",

  // Auth
  sign_in: "Enter",
  sign_up: "Join Now",
  sign_out: "Comot",
  email: "Email",
  password: "Password",
  confirm_password: "Put Password Again",
  full_name: "Your Full Name",
  business_name: "Your Business Name (no must)",
  phone: "Phone Number",
  already_have_account: "You don get account before?",
  no_account: "You never get account?",
  create_account: "Create Account",
  welcome_back: "Welcome back!",
  enter_credentials: "Put your details make you continue",

  // Navigation
  dashboard: "Home",
  income: "Money In",
  debtors: "People Wey Owe You",
  settings: "Setting",
  back: "Go Back",

  // Dashboard
  good_morning: "Good morning",
  good_afternoon: "Good afternoon",
  good_evening: "Good evening",
  today_money: "Money Wey You Make Today",
  today_income: "Today Income",
  total_owed: "Total Wey People Owe You",
  this_week: "This Week",
  this_month: "This Month",
  quick_add: "Add Quick Quick",
  recent_transactions: "Recent Money",
  view_all: "See All",
  no_income_today: "You never add any money today",
  start_recording: "Start recording",

  // Income
  add_income: "Add Money",
  income_amount: "How Much",
  income_description: "Wetin be this money for",
  income_category: "Type",
  income_date: "Date",
  payment_mode: "How You Collect Am",
  save_income: "Save Am",
  income_saved: "Money don save!",
  income_list: "Your Money List",
  filter_by_date: "Filter by date",
  total_income: "Total Money",
  no_income: "You never add any money",
  add_first_income: "Add your first money",
  income_deleted: "Money don delete",
  delete_income: "Delete Money",
  confirm_delete: "You sure say you wan delete this one?",
  edit_income: "Edit Money",
  income_updated: "Money don update!",

  // Categories
  cat_general: "General",
  cat_sales: "Sales",
  cat_services: "Service",
  cat_food: "Food",
  cat_transport: "Transport",
  cat_other: "Other",

  // Payment modes
  mode_cash: "Cash",
  mode_transfer: "Transfer",
  mode_paystack: "Paystack",
  mode_pos: "POS",
  mode_other: "Other",

  // Debtors
  debtors_title: "People Wey Owe You",
  add_debtor: "Add Person",
  debtor_name: "Customer Name",
  debtor_phone: "Phone Number",
  debtor_amount: "How Much Dem Owe",
  debtor_description: "Wetin be this for",
  debtor_due_date: "When Dem Go Pay (no must)",
  save_debtor: "Save Am",
  debtor_saved: "Person don save!",
  debtor_updated: "Person don update!",
  debtor_deleted: "Person don remove",
  edit_debtor: "Edit Person",
  delete_debtor: "Remove Person",
  mark_paid: "Mark as Paid",
  mark_partial: "Add Part Payment",
  partial_amount: "How Much Dem Pay",
  amount_remaining: "How Much Remain",
  no_debtors: "Nobody owe you yet",
  all_clear: "E clear! Nobody owe you money",
  total_debtors: "Total People Wey Owe",
  overdue: "Overdue",
  due_today: "Due Today",
  pending: "Still Pending",
  paid: "Done Pay",
  partial: "Part Pay",

  // WhatsApp Reminder
  send_reminder: "Send Reminder",
  whatsapp_reminder: "WhatsApp Reminder",
  reminder_sent: "Reminder don go!",
  copy_message: "Copy Message",
  open_whatsapp: "Open WhatsApp",
  reminder_template: "Hello {name}, abeg remember say you still owe {amount}. Abeg pay when you get chance. Thank you!",
  custom_message: "Custom Message",
  send_via_whatsapp: "Send via WhatsApp",

  // Settings
  settings_title: "Setting",
  language: "Language",
  currency: "Currency",
  profile: "Your Profile",
  save_settings: "Save Am",
  settings_saved: "Setting don save!",

  // Offline
  offline_mode: "Offline Mode",
  offline_message: "You no get internet. E go sync when you connect back.",
  syncing: "Syncing...",
  synced: "Everything don sync",
  pending_sync: "{count} things still dey wait to sync",

  // Errors & Validation
  required_field: "This field no go empty",
  invalid_email: "Email no correct",
  password_min: "Password must be at least 8 characters",
  password_mismatch: "Password no match",
  amount_invalid: "Put correct amount",
  amount_positive: "Amount must pass zero",
  server_error: "Something go wrong. Try again.",
  network_error: "Network problem. Check your connection.",

  // Common Actions
  save: "Save",
  cancel: "Cancel",
  delete: "Delete",
  edit: "Edit",
  close: "Close",
  confirm: "Confirm",
  loading: "Loading...",
  retry: "Try Again",
  search: "Search",
  yes: "Yes",
  no: "No",
  ok: "OK",
  done: "Done",

  // Dates
  today: "Today",
  yesterday: "Yesterday",

  // Paystack
  pay_now: "Pay Now",
  payment_successful: "Payment Don Enter!",
  payment_failed: "Payment Fail",
  payment_pending: "Payment Still Pending",
};
