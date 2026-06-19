"use client";

import * as React from "react";
import { 
  LayoutDashboard, 
  LayoutGrid, 
  Users, 
  ShoppingBag, 
  TrendingUp, 
  Bot, 
  FileText, 
  Share2, 
  Calendar as CalendarIcon, 
  LifeBuoy, 
  Settings, 
  ChevronDown, 
  ShoppingCart, 
  ChevronLeft, 
  ChevronRight, 
  Menu, 
  X, 
  Search, 
  Plus, 
  Check, 
  Trash, 
  PlusCircle, 
  Download, 
  UserPlus, 
  FolderOpen, 
  MessageSquare, 
  Send, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight, 
  CheckSquare, 
  Square, 
  Bell, 
  User, 
  LogOut, 
  Sun, 
  Filter, 
  Loader2,
  Lock,
  Globe,
  Star,
  Zap,
  Briefcase,
  Heart,
  Smile,
  MoreHorizontal,
  Coins,
  Gem,
  Award,
  Activity,
  Image as ImageIcon,
  PlusSquare,
  Edit,
  ShieldAlert,
  Inbox,
  Shield,
  Sliders,
  Sparkle,
  Newspaper,
  Megaphone,
  Folder,
  GraduationCap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useIsMobile } from "@/hooks/use-mobile";

// App Types
interface AppUser {
  id: string;
  name: string;
  role: string;
  email: string;
  status: "active" | "inactive" | "suspended";
  isOnline: boolean;
  registeredDate: string;
}

interface MarketItem {
  id: string;
  name: string;
  desc: string;
  category: "analytics" | "automation" | "content" | "utilities";
  rating: number;
  installed: boolean;
  downloads: number;
  price: string;
}

interface CRMDeal {
  id: string;
  name: string;
  client: string;
  value: number;
  stage: "lead" | "negotiation" | "contract" | "closed";
  date: string;
}

interface ChatMessage {
  id: string;
  sender: "user" | "agent";
  text: string;
  timestamp: string;
}

interface LegalDoc {
  id: string;
  title: string;
  type: string;
  status: "approved" | "pending" | "signed";
  date: string;
  author: string;
}

interface SocialPost {
  id: string;
  author: string;
  role: string;
  content: string;
  likes: number;
  hasLiked: boolean;
  commentsCount: number;
  time: string;
}

interface SupportTicket {
  id: string;
  title: string;
  priority: "low" | "medium" | "high";
  status: "open" | "in_progress" | "closed";
  created: string;
  user: string;
}

interface CalendarEvent {
  id: string;
  title: string;
  date: string; 
  time: string;
  type: "meeting" | "webinar" | "audit" | "release";
}

interface ActivityLog {
  id: string;
  text: string;
  time: string;
  category: "crm" | "users" | "ai" | "docs" | "general";
}

interface AnnouncementItem {
  id: string;
  title: string;
  category: "Важное" | "Сотрудничество" | "Мероприятия" | "Прочее";
  content: string;
  author: string;
  date: string;
}

interface VacancyItem {
  id: string;
  title: string;
  company: string;
  salary: string;
  type: string;
  desc: string;
  applied: boolean;
}

interface ProjectItem {
  id: string;
  title: string;
  leader: string;
  budget: string;
  status: "Тендер" | "Разработка" | "MVP" | "Релиз";
  progress: number;
  desc: string;
}

interface CourseItem {
  id: string;
  title: string;
  duration: string;
  lecturer: string;
  enrolled: boolean;
  progress: number;
  desc: string;
}

// Pure helper functions outside the React component context to satisfy ESLint purity rules
let sequenceCounter = 0;
function generateSafeId(prefix: string): string {
  sequenceCounter += 1;
  const suffix = typeof window !== "undefined" ? String(Math.floor(sequenceCounter + (window.performance?.now?.() || 0))) : String(sequenceCounter);
  return `${prefix}_${sequenceCounter}_${suffix}`;
}

function getSafeTimeString(): string {
  const d = new Date();
  const hrs = String(d.getHours()).padStart(2, "0");
  const mns = String(d.getMinutes()).padStart(2, "0");
  return `${hrs}:${mns}`;
}

function getSafeDateString(): string {
  const d = new Date();
  const yr = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const dy = String(d.getDate()).padStart(2, "0");
  return `${yr}-${mo}-${dy}`;
}

export default function CommunityAdminPage() {
  const isMobile = useIsMobile();
  
  // Navigation
  const [currentTab, setCurrentTab] = React.useState<string>("news");
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState<boolean>(false);
  const [showProfileDrawer, setShowProfileDrawer] = React.useState<boolean>(false);
  
  // Custom Coins & UI details
  const [coinsCount, setCoinsCount] = React.useState<number>(140);
  const [gemsCount, setGemsCount] = React.useState<number>(80);
  const [creditsCount, setCreditsCount] = React.useState<number>(95);

  // States
  const [users, setUsers] = React.useState<AppUser[]>([
    { id: "1", name: "Сергей Николаев", role: "Администратор", email: "serg.nikolaev@cpir.ru", status: "active", isOnline: true, registeredDate: "2026-01-15" },
    { id: "2", name: "Иван Петров", role: "Интегратор", email: "petrov@cpir.ru", status: "active", isOnline: true, registeredDate: "2026-02-10" },
    { id: "3", name: "Мария Смирнова", role: "Контент-менеджер", email: "masha.sm@cpir.ru", status: "active", isOnline: false, registeredDate: "2026-03-01" },
    { id: "4", name: "Дмитрий Козлов", role: "Аналитик", email: "d.kozlov@cpir.ru", status: "inactive", isOnline: false, registeredDate: "2026-03-12" },
    { id: "5", name: "Анна Кузнецова", role: "Менеджер CRM", email: "kuznecova@cpir.ru", status: "active", isOnline: true, registeredDate: "2026-04-05" },
    { id: "6", name: "Алексей Соколов", role: "Пользователь", email: "sokol@cpir.ru", status: "suspended", isOnline: false, registeredDate: "2026-05-20" },
  ]);

  const [marketplaceItems, setMarketplaceItems] = React.useState<MarketItem[]>([
    { id: "m1", name: "Умная аналитика продаж", desc: "Автоматический анализ воронок продаж и прогнозирование выручки на базе ИИ.", category: "analytics", rating: 4.9, installed: true, downloads: 1420, price: "Бесплатно" },
    { id: "m2", name: "AI Генератор новостей", desc: "Плагин для автоматического создания новостных статей из коротких тезисов.", category: "content", rating: 4.7, installed: false, downloads: 830, price: "990 ₽/мес" },
    { id: "m3", name: "Авто-рассылка цепочек CRM", desc: "Умное управление письмами и сообщениями клиентам во время сделок.", category: "automation", rating: 4.8, installed: true, downloads: 2100, price: "Бесплатно" },
    { id: "m4", name: "Анализатор документов", desc: "Сверяет договора на юридическую корректность и подсвечивает риски.", category: "utilities", rating: 4.5, installed: false, downloads: 410, price: "1990 ₽/мес" },
    { id: "m5", name: "Календарное ИИ-планирование", desc: "Оптимизация встреч команды и бронирование свободного времени.", category: "automation", rating: 4.6, installed: false, downloads: 650, price: "Бесплатно" }
  ]);

  const [crmDeals, setCrmDeals] = React.useState<CRMDeal[]>([
    { id: "c1", name: "Лицензии Литературный дом Enterprise", client: "АО СвязьИнвест", value: 1250000, stage: "contract", date: "2026-05-25" },
    { id: "c2", name: "Внедрение AI-модели", client: "ООО РитейлГрупп", value: 850000, stage: "negotiation", date: "2026-05-28" },
    { id: "c3", name: "Консультационный аудит", client: "ПАО МеталлТех", value: 320000, stage: "lead", date: "2026-05-29" },
    { id: "c4", name: "Техническое обслуживание", client: "ООО СтройМаш", value: 150000, stage: "closed", date: "2026-05-18" },
    { id: "c5", name: "Поставка AI-агентов", client: "АО ТехПрогресс", value: 2100000, stage: "negotiation", date: "2026-05-27" }
  ]);

  const [chatMessages, setChatMessages] = React.useState<ChatMessage[]>([
    { id: "g1", sender: "agent", text: "Здравствуйте, Сергей! Я интеллектуальный ассистент Литературный дом. Я могу помочь вам проанализировать график динамики роста, экспортировать базу пользователей или автоматизировать сделки в CRM. Чем могу помочь?", timestamp: "10:05" }
  ]);
  const [userPrompt, setUserPrompt] = React.useState<string>("");
  const [chatLoading, setChatLoading] = React.useState<boolean>(false);
  const [selectedAgentPersona, setSelectedAgentPersona] = React.useState<string>("Аналитик");

  const [docs, setDocs] = React.useState<LegalDoc[]>([
    { id: "d1", title: "Регламент Литературный дом на 2026 год.pdf", type: "Регламент", status: "signed", date: "2026-05-10", author: "Николаев С." },
    { id: "d2", title: "Договор поставки лицензий АО СвязьИнвест.docx", type: "Договор", status: "pending", date: "2026-05-25", author: "Николаев С." },
    { id: "d3", title: "Отчет по динамике за 1 квартал.pdf", type: "Отчет", status: "approved", date: "2026-04-30", author: "Козлов Д." },
    { id: "d4", title: "Техническое задание на интеграцию CRM.pdf", type: "ТЗ", status: "pending", date: "2026-05-28", author: "Петров И." }
  ]);

  const [posts, setPosts] = React.useState<SocialPost[]>([
    { id: "p1", author: "Сергей Николаев", role: "Администратор", content: "Коллеги, зафиксировали рекордную динамику роста на платформе Литературный дом! 🔥 За последние 24 часа к нам присоединилось 12 новых пользователей, а активность ИИ-агентов выросла на 40%. Спасибо всей команде за отличную интеграцию!", likes: 14, hasLiked: false, commentsCount: 3, time: "2 часа назад" },
    { id: "p2", author: "Мария Смирнова", role: "Контент-менеджер", content: "Обновила базу материалов в разделе управления контентом. Теперь все шаблоны новостных рассылок доступны со светлым и адаптивным стилем оформления. Дайте знать, если заметите недоработки на планшетах.", likes: 8, hasLiked: true, commentsCount: 1, time: "Сегодня в 12:40" },
    { id: "p3", author: "Иван Петров", role: "Интегратор", content: "Подключил новый сценарий автоматизации в Маркетплейсе. Теперь сделки CRM при переходе на этап договора отправляют смарт-уведомление напрямую в чат ответственного сотрудника.", likes: 11, hasLiked: false, commentsCount: 0, time: "Вчера в 18:05" }
  ]);
  const [newPostContent, setNewPostContent] = React.useState<string>("");

  const [calendarEvents, setCalendarEvents] = React.useState<CalendarEvent[]>([
    { id: "e1", title: "Презентация ИИ-агентов в Литературный дом", date: "2026-05-30", time: "11:00", type: "webinar" },
    { id: "e2", title: "Подписание договора с АО СвязьИнвест", date: "2026-05-30", time: "15:30", type: "meeting" },
    { id: "e3", title: "Еженедельный аудит динамики CRM", date: "2026-06-02", time: "10:00", type: "audit" },
    { id: "e4", title: "Релиз модуля генератора контента", date: "2026-06-05", time: "18:00", type: "release" }
  ]);

  const [supportTickets, setSupportTickets] = React.useState<SupportTicket[]>([
    { id: "t1", title: "Не загружается график Динамики роста в Safari", priority: "high", status: "open", created: "2026-05-29", user: "Козлов Д." },
    { id: "t2", title: "Ошибка при установке плагина из маркетплейса", priority: "medium", status: "in_progress", created: "2026-05-28", user: "Смирнова М." },
    { id: "t3", title: "Запрос на увеличение лимитов генерации ИИ", priority: "low", status: "closed", created: "2026-05-26", user: "Потапов А." }
  ]);

  const [logs, setLogs] = React.useState<ActivityLog[]>([
    { id: "l1", text: "Сергей Николаев опубликовал пост в Ленте", time: "16:40", category: "general" },
    { id: "l2", text: "Добавлен новый лид 'АО ТехПрогресс' на 2.1 млн ₽", time: "15:10", category: "crm" },
    { id: "l3", text: "Пользователь Иван Петров подключился в систему", time: "14:22", category: "users" },
    { id: "l4", text: "ИИ-агент 'Аналитик' сгенерировал еженедельный отчет", time: "12:05", category: "ai" }
  ]);

  // Form states
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [addUserOpen, setAddUserOpen] = React.useState<boolean>(false);
  const [newUserName, setNewUserName] = React.useState<string>("");
  const [newUserEmail, setNewUserEmail] = React.useState<string>("");
  const [newUserRole, setNewUserRole] = React.useState<string>("Пользователь");
  
  const [addDealOpen, setAddDealOpen] = React.useState<boolean>(false);
  const [newDealName, setNewDealName] = React.useState<string>("");
  const [newDealClient, setNewDealClient] = React.useState<string>("");
  const [newDealValue, setNewDealValue] = React.useState<string>("");
  const [newDealStage, setNewDealStage] = React.useState<"lead" | "negotiation" | "contract" | "closed">("lead");

  const [addEventOpen, setAddEventOpen] = React.useState<boolean>(false);
  const [newEventTitle, setNewEventTitle] = React.useState<string>("");
  const [newEventDate, setNewEventDate] = React.useState<string>("");
  const [newEventTime, setNewEventTime] = React.useState<string>("");
  const [newEventType, setNewEventType] = React.useState<"meeting" | "webinar" | "audit" | "release">("meeting");

  const [supportMessage, setSupportMessage] = React.useState<string>("");

  // News and profile states
  const [selectedProfile, setSelectedProfile] = React.useState<AppUser | null>(null);
  const [newsFilter, setNewsFilter] = React.useState<string>("all");
  const [newLogText, setNewLogText] = React.useState<string>("");
  const [newLogCategory, setNewLogCategory] = React.useState<"crm" | "users" | "ai" | "docs" | "general">("general");

  // New modules states
  const [announcements, setAnnouncements] = React.useState<AnnouncementItem[]>([
    { id: "an1", title: "Скидка на аренду конференц-зала в Литературный дом", category: "Важное", content: "Для всех сертифицированных интеграторов сообщества действует специальная скидка 50% на аренду переговорных комнат и конференц-зала в центральном корпусе технопарка Литературный дом.", author: "Администрация Литературный дом", date: "2026-05-28" },
    { id: "an2", title: "Ищем со-исполнителей под крупный госконтракт", category: "Сотрудничество", content: "Ищем опытных партнеров с компетенциями в области смарт-контрактов Ethereum и Hyperledger для разработки децентрализованной шины данных.", author: "АО СвязьИнвест", date: "2026-05-27" },
    { id: "an3", title: "Гранты на цифровую трансформацию ИИ", category: "Мероприятия", content: "Начался сбор заявок на соискание ежегодных грантов от фонда содействия Литературный дом. Поддерживаются ИИ-ассистенты и распределенные CRM-модели логистики.", author: "Фонд Развития", date: "2026-05-25" },
    { id: "an4", title: "Распродажа серверных стоек Supermicro", category: "Прочее", content: "В рамках плановой модернизации оборудования продаем 3 б/у серверные стойки в полной комплектации. Состояние идеальное, гарантия от консорциума.", author: "Технический отдел", date: "2026-05-24" }
  ]);
  const [addAnnouncementOpen, setAddAnnouncementOpen] = React.useState<boolean>(false);
  const [newAnnTitle, setNewAnnTitle] = React.useState<string>("");
  const [newAnnCategory, setNewAnnCategory] = React.useState<"Важное" | "Сотрудничество" | "Мероприятия" | "Прочее">("Важное");
  const [newAnnContent, setNewAnnContent] = React.useState<string>("");

  const [vacancies, setVacancies] = React.useState<VacancyItem[]>([
    { id: "v1", title: "Старший React / Next.js разработчик", company: "Консорциум Литературный дом", salary: "180 000 - 240 000 ₽", type: "Полный день", desc: "Разработка многопользовательского кабинета интеграторов, оптимизация виджетов динамики и проектирование ИИ-агентов на базе Google GenAI SDK.", applied: false },
    { id: "v2", title: "Специалист по внедрению CRM систем", company: "АО СвязьИнвест", salary: "120 000 - 160 000 ₽", type: "Проектная работа", desc: "Настройка сложных интеграционных воронок, перенос легаси бизнес-логики и автоматизация отправки регламентированного документооборота.", applied: false },
    { id: "v3", title: "Инженер по обучению ИИ-моделей (Prompt Engineer)", company: "Лаборатория AI Литературный дом", salary: "150 000 - 200 000 ₽", type: "Удаленно", desc: "Развитие базы знаний системных ИИ-ассистентов, написание промптов повышенной точности и валидация ИИ отчетов по финансам.", applied: false }
  ]);
  const [addVacancyOpen, setAddVacancyOpen] = React.useState<boolean>(false);
  const [newVacTitle, setNewVacTitle] = React.useState<string>("");
  const [newVacCompany, setNewVacCompany] = React.useState<string>("");
  const [newVacSalary, setNewVacSalary] = React.useState<string>("");
  const [newVacType, setNewVacType] = React.useState<string>("Полный день");
  const [newVacDesc, setNewVacDesc] = React.useState<string>("");

  const [projects, setProjects] = React.useState<ProjectItem[]>([
    { id: "pr1", title: "Многомодульная облачная CRM СвязьИнвест", leader: "Козлов Д.", budget: "5 000 000 ₽", status: "Разработка", progress: 65, desc: "Перевод распределенных отделов продаж АО СвязьИнвест на единый цифровой регламент и установку смарт-агентов." },
    { id: "pr2", title: "Проектирование национальной шины Литературный дом", leader: "Николаев С.", budget: "12 500 000 ₽", status: "Тендер", progress: 15, desc: "Создание архитектурных спецификаций для сквозного шифрованного обмена документами и финансовой отчетностью между участниками." },
    { id: "pr3", title: "Интеллектуальный генератор регламентов Литературный дом", leader: "Смирнова М.", budget: "3 000 000 ₽", status: "MVP", progress: 90, desc: "Внедрение генерации юридических файлов 'на лету' с автоматическим ИИ-контролем регуляторных требований." },
    { id: "pr4", title: "Защищенный реестр участников консорциума", leader: "Петров И.", budget: "1 800 000 ₽", status: "Релиз", progress: 100, desc: "Релиз полнофункционального каталога интеграторов с верифицированными цифровыми подписями." }
  ]);
  const [addProjectOpen, setAddProjectOpen] = React.useState<boolean>(false);
  const [newProjTitle, setNewProjTitle] = React.useState<string>("");
  const [newProjLeader, setNewProjLeader] = React.useState<string>("");
  const [newProjBudget, setNewProjBudget] = React.useState<string>("");
  const [newProjStatus, setNewProjStatus] = React.useState<"Тендер" | "Разработка" | "MVP" | "Релиз">("Тендер");
  const [newProjProgress, setNewProjProgress] = React.useState<number>(10);
  const [newProjDesc, setNewProjDesc] = React.useState<string>("");

  // Courses states
  const [courses, setCourses] = React.useState<CourseItem[]>([
    { id: "c1", title: "Архитектура ИИ-агентов в бизнесе", duration: "24 часа", lecturer: "Профессор Кравцов А. И.", enrolled: true, progress: 45, desc: "Изучение паттернов интеграции языковых моделей семейства Gemini, организация векторых баз данных и разработка RAG-решений." },
    { id: "c2", title: "Регламентированный аудит смарт-контрактов", duration: "18 часов", lecturer: "Николаев С. В.", enrolled: false, progress: 0, desc: "Практический курс по поиску уязвимостей в смарт-контрактах, оптимизация потребления газа и построение сценариев тестирования." },
    { id: "c3", title: "Управление цифровым консорциумом интеграторов", duration: "12 часов", lecturer: "Козлов Д. Д.", enrolled: true, progress: 100, desc: "Организация сквозного проектного управления, юридические рамки консорциумов Литературный дом и управление финансовыми регламентами." }
  ]);
  const [addCourseOpen, setAddCourseOpen] = React.useState<boolean>(false);
  const [newCourseTitle, setNewCourseTitle] = React.useState<string>("");
  const [newCourseDuration, setNewCourseDuration] = React.useState<string>("");
  const [newCourseLecturer, setNewCourseLecturer] = React.useState<string>("");
  const [newCourseDesc, setNewCourseDesc] = React.useState<string>("");

  // Profile data
  const [profileName, setProfileName] = React.useState<string>("Сергей Николаев");
  const [profileRole, setProfileRole] = React.useState<string>("Администратор");
  const [profileEmail, setProfileEmail] = React.useState<string>("serg.nikolaev@mirovizor.ru");
  const [profileBio, setProfileBio] = React.useState<string>("Управляю цифровым развитием Литературный дом. Настраиваю ИИ-агентов, CRM интеграции.");

  // Save/Load LocalStorage
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUsers = localStorage.getItem("c_users");
      const storedDeals = localStorage.getItem("c_deals");
      const storedPosts = localStorage.getItem("c_posts");
      const storedEvents = localStorage.getItem("c_events");
      const storedDocs = localStorage.getItem("c_docs");
      const storedTickets = localStorage.getItem("c_tickets");
      const storedCoins = localStorage.getItem("c_coins");
      
      // Defer state updates to avoid synchronous cascading renders in React effect
      setTimeout(() => {
        if (storedUsers) setUsers(JSON.parse(storedUsers));
        if (storedDeals) setCrmDeals(JSON.parse(storedDeals));
        if (storedPosts) setPosts(JSON.parse(storedPosts));
        if (storedEvents) setCalendarEvents(JSON.parse(storedEvents));
        if (storedDocs) setDocs(JSON.parse(storedDocs));
        if (storedTickets) setSupportTickets(JSON.parse(storedTickets));
        if (storedCoins) setCoinsCount(Number(storedCoins));
      }, 0);
    }
  }, []);

  const saveToLocalStorage = (key: string, data: any) => {
    if (typeof window !== "undefined") {
      localStorage.setItem(key, JSON.stringify(data));
    }
  };

  // State Change interceptors to log actions & sync
  const updateUsers = (newList: AppUser[]) => {
    setUsers(newList);
    saveToLocalStorage("c_users", newList);
  };

  const updateDeals = (newList: CRMDeal[]) => {
    setCrmDeals(newList);
    saveToLocalStorage("c_deals", newList);
  };

  const updatePosts = (newList: SocialPost[]) => {
    setPosts(newList);
    saveToLocalStorage("c_posts", newList);
  };

  const updateEvents = (newList: CalendarEvent[]) => {
    setCalendarEvents(newList);
    saveToLocalStorage("c_events", newList);
  };

  const updateDocs = (newList: LegalDoc[]) => {
    setDocs(newList);
    saveToLocalStorage("c_docs", newList);
  };

  const updateTickets = (newList: SupportTicket[]) => {
    setSupportTickets(newList);
    saveToLocalStorage("c_tickets", newList);
  };

  const addLog = (text: string, category: "crm" | "users" | "ai" | "docs" | "general" = "general") => {
    const newL: ActivityLog = {
      id: generateSafeId("log"),
      text,
      time: getSafeTimeString(),
      category
    };
    setLogs(prev => [newL, ...prev.slice(0, 10)]);
  };

  // Navigation Items (Matches visual left-sidebar sidebar from image)
  const leftSidebarItems: { id: string; title: string; icon: any; isAi?: boolean }[] = [
    { id: "dashboard", title: "Дашборд", icon: LayoutDashboard },
    { id: "members", title: "Читатели", icon: Users },
    { id: "inbox", title: "Инбокс агента", icon: Inbox, isAi: true },
    { id: "plugins", title: "Плагины", icon: Shield },
    { id: "news", title: "Новости", icon: Newspaper },
    { id: "messenger", title: "Мессенджер", icon: MessageSquare, isAi: true },
    { id: "calendar", title: "Мероприятия", icon: CalendarIcon },
    { id: "announcements", title: "Объявления", icon: Megaphone },
    { id: "vacancies", title: "Вакансии", icon: Briefcase },
    { id: "projects", title: "Проекты", icon: Folder },
    { id: "education", title: "Обучение", icon: GraduationCap },
    { id: "crm", title: "Аналитика", icon: TrendingUp },
    { id: "marketplace", title: "Маркетплейс", icon: ShoppingBag },
    { id: "documents", title: "Документы", icon: FileText },
    { id: "support", title: "Поддержка", icon: LifeBuoy },
    { id: "settings", title: "Настройки", icon: Settings },
  ];

  // AI assistant simulation call
  const handleSendChatMessage = async () => {
    if (!userPrompt.trim()) return;

    const userMsg: ChatMessage = {
      id: generateSafeId("chat"),
      sender: "user",
      text: userPrompt,
      timestamp: getSafeTimeString()
    };

    setChatMessages(prev => [...prev, userMsg]);
    const promptText = userPrompt;
    setUserPrompt("");
    setChatLoading(true);
    addLog(`Запрос к ИИ (${selectedAgentPersona}): "${promptText.substring(0, 20)}..."`, "ai");

    try {
      const response = await fetch("/api/gemini/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptText,
          config: {
            systemInstruction: `Вы — интеллектуальный ИИ-ассистент платформы Литературный дом в роли "${selectedAgentPersona}". Помогайте пользователю Сергею оптимизировать показатели динамики роста, автоматизировать сделки в CRM (сейчас на балансе ${coinsCount} коинов), отвечать на вопросы о пользователях и плагинах.`
          }
        })
      });

      const data = await response.json();
      
      const agentMsg: ChatMessage = {
        id: generateSafeId("chat_res"),
        sender: "agent",
        text: data.text || "Извините, не удалось сформировать ответ.",
        timestamp: getSafeTimeString()
      };

      setChatMessages(prev => [...prev, agentMsg]);
      setCoinsCount(prev => prev + 5); // Add coins as reward for ИИ activity
    } catch (e) {
      const errorMsg: ChatMessage = {
        id: generateSafeId("chat_err"),
        sender: "agent",
        text: "Произошла ошибка связи с сервером. Включен демо-режим: рекомендуем проверить настройки GEMINI_API_KEY в панели Secrets во избежание сбоев.",
        timestamp: getSafeTimeString()
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setChatLoading(false);
    }
  };

  // Add Social post
  const handleAddPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    const newPost: SocialPost = {
      id: generateSafeId("post"),
      author: profileName,
      role: profileRole,
      content: newPostContent,
      likes: 0,
      hasLiked: false,
      commentsCount: 0,
      time: "Только что"
    };

    updatePosts([newPost, ...posts]);
    setNewPostContent("");
    setCoinsCount(prev => prev + 10); // Reward active posters
    addLog("Опубликован новый пост в ленте сообщества");
  };

  const handleLikePost = (id: string) => {
    const updated = posts.map(p => {
      if (p.id === id) {
        return {
          ...p,
          likes: p.hasLiked ? p.likes - 1 : p.likes + 1,
          hasLiked: !p.hasLiked
        };
      }
      return p;
    });
    updatePosts(updated);
  };

  // Add CRM deal
  const handleAddDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDealName.trim() || !newDealClient.trim() || !newDealValue.trim()) return;

    const val = parseInt(newDealValue) || 0;
    const newDeal: CRMDeal = {
      id: generateSafeId("deal"),
      name: newDealName,
      client: newDealClient,
      value: val,
      stage: newDealStage,
      date: getSafeDateString()
    };

    updateDeals([newDeal, ...crmDeals]);
    setNewDealName("");
    setNewDealClient("");
    setNewDealValue("");
    setNewDealStage("lead");
    setAddDealOpen(false);
    addLog(`Создана CRM-сделка с "${newDealClient}" на сумму ${val.toLocaleString()} ₽`, "crm");
  };

  const moveDeal = (dealId: string, targetStage: "lead" | "negotiation" | "contract" | "closed") => {
    const updated = crmDeals.map(d => {
      if (d.id === dealId) {
        return { ...d, stage: targetStage };
      }
      return d;
    });
    updateDeals(updated);
    const targetDeal = crmDeals.find(d => d.id === dealId);
    if (targetDeal) {
      addLog(`Сделка "${targetDeal.name}" переведена на этап [${targetStage.toUpperCase()}]`, "crm");
    }
  };

  const deleteDeal = (dealId: string) => {
    const targetDeal = crmDeals.find(d => d.id === dealId);
    updateDeals(crmDeals.filter(d => d.id !== dealId));
    if (targetDeal) {
      addLog(`Удалена сделка "${targetDeal.name}"`, "crm");
    }
  };

  // Add User Operation
  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;

    const newUser: AppUser = {
      id: generateSafeId("usr"),
      name: newUserName,
      role: newUserRole,
      email: newUserEmail,
      status: "active",
      isOnline: false,
      registeredDate: getSafeDateString()
    };

    updateUsers([newUser, ...users]);
    setNewUserName("");
    setNewUserEmail("");
    setNewUserRole("Пользователь");
    setAddUserOpen(false);
    addLog(`Добавлен новый пользователь: ${newUserName} (${newUserRole})`, "users");
  };

  const toggleUserStatus = (id: string) => {
    const updated = users.map(u => {
      if (u.id === id) {
        const nextStatus: "active" | "inactive" | "suspended" = 
          u.status === "active" ? "inactive" : u.status === "inactive" ? "suspended" : "active";
        return { ...u, status: nextStatus };
      }
      return u;
    });
    updateUsers(updated);
    addLog(`Изменен статус пользователя`, "users");
  };

  // Remove User Callback
  const handleRemoveUser = (id: string) => {
    const filtered = users.filter(u => u.id !== id);
    updateUsers(filtered);
    addLog(`Пользователь был удален администратором`, "users");
  };

  // Switch installation of plugins
  const toggleInstallPlugin = (id: string) => {
    const updated = marketplaceItems.map(item => {
      if (item.id === id) {
        addLog(`${item.installed ? 'Деинсталлирован' : 'Установлен'} плагин "${item.name}"`);
        return { ...item, installed: !item.installed };
      }
      return item;
    });
    setMarketplaceItems(updated);
  };

  // Sign document callback
  const signDoc = (id: string) => {
    const updated = docs.map(d => {
      if (d.id === id) {
        return { ...d, status: "signed" as const };
      }
      return d;
    });
    updateDocs(updated);
    const targetDoc = docs.find(d => d.id === id);
    if (targetDoc) {
      addLog(`Документ "${targetDoc.title}" подписан цифровой подписью Литературный дом`, "docs");
      setGemsCount(prev => prev + 15); // digital seal bonus
    }
  };

  // Add Calendar Event planner
  const handleAddCalendarEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim() || !newEventDate.trim() || !newEventTime.trim()) return;

    const newEv: CalendarEvent = {
      id: generateSafeId("ev"),
      title: newEventTitle,
      date: newEventDate,
      time: newEventTime,
      type: newEventType
    };

    updateEvents([...calendarEvents, newEv]);
    setNewEventTitle("");
    setNewEventDate("");
    setNewEventTime("");
    setNewEventType("meeting");
    setAddEventOpen(false);
    addLog(`Запланировано мероприятие: "${newEv.title}" на ${newEventDate}`);
  };

  // Submit support request
  const handleAddSupportTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;

    const newTicket: SupportTicket = {
      id: "t" + generateSafeId("tk"),
      title: supportMessage,
      priority: "medium",
      status: "open",
      created: getSafeDateString(),
      user: profileName
    };

    updateTickets([newTicket, ...supportTickets]);
    setSupportMessage("");
    addLog("Зарегистрировано обращение в службу поддержки");
    alert("Ваш тикет зафиксирован интеллектуальным логгером Литературный дом!");
  };

  // Filters for search query
  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-slate-800 flex flex-row font-sans antialiased overflow-hidden">
      
      {/* ================= LEFT MINIMAL COLLAPSIBLE SIDEBAR ================= */}
      <aside 
        id="collapsible-community-sidebar"
        className={`bg-white border-r border-slate-200/80 shrink-0 select-none flex flex-col transition-all duration-300 ease-in-out z-20 h-screen sticky top-0 ${
          sidebarCollapsed ? "w-16 md:w-[70px]" : "w-72"
        } ${isMobile ? "hidden" : "flex"}`}
      >
        {/* Collapse/Expand state controller bar with Logo & Title */}
        <div className="h-[68px] flex items-center px-4 border-b border-slate-100 shrink-0">
          {!sidebarCollapsed ? (
            <div className="flex items-center gap-2.5 cursor-pointer">
              {/* Double bubble social logo from illustration */}
              <div className="w-[38px] h-[38px] bg-[#FF5A36] rounded-full flex items-center justify-center text-white font-black text-xl shadow-md shadow-orange-500/15">
                Л
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-base text-[#1E293B] tracking-tight leading-none">
                  Литературный дом
                </span>
                <span className="text-[10px] font-semibold text-slate-400">
                  Панель управления
                </span>
              </div>
            </div>
          ) : (
            <div 
              onClick={() => setSidebarCollapsed(false)}
              className="w-[38px] h-[38px] bg-[#FF5A36] rounded-full flex items-center justify-center text-white font-black text-xl shadow-md shadow-orange-500/15 mx-auto cursor-pointer"
              title="Развернуть меню"
            >
              Л
            </div>
          )}
        </div>

        {/* Navigation Links with Active Highlighting */}
        <div className="flex-1 py-4 px-2.5 space-y-1.5 overflow-y-auto scrollbar-none">
          {leftSidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer ${
                  isActive 
                    ? "bg-[#FF5A36] text-white shadow-lg shadow-orange-500/15" 
                    : "text-slate-500 hover:bg-slate-100/80 hover:text-slate-900"
                } ${sidebarCollapsed ? "justify-center px-0" : ""}`}
                title={sidebarCollapsed ? item.title : undefined}
              >
                <div className="relative shrink-0">
                  <Icon className={`h-4.5 w-4.5 ${item.isAi && !isActive ? "text-[#FF5A36] animate-pulse" : ""}`} />
                  {item.isAi && (
                    <span className="absolute -top-1 -right-1 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                    </span>
                  )}
                </div>
                {!sidebarCollapsed && <span className="truncate">{item.title}</span>}
              </button>
            );
          })}
          
          {sidebarCollapsed && (
            <div className="pt-2 border-t border-slate-100 flex justify-center">
              <button 
                onClick={() => setSidebarCollapsed(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-800 transition-all cursor-pointer"
                title="Развернуть меню"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>
            </div>
          )}
        </div>

        {/* ---------------- COLLAPSED USER PROFILE (EXACTLY AS SECOND REFERENCED IMAGE) ---------------- */}
        <div className="p-3 border-t border-slate-200/60 bg-slate-50/50 mt-auto shrink-0">
          {sidebarCollapsed ? (
            /* COLLAPSED AVATAR LOOK - Green indicator dot on bottom right */
            <div className="flex flex-col items-center justify-center animate-fade-in">
              <button 
                id="user-avatar-collapsed"
                onClick={() => setShowProfileDrawer(!showProfileDrawer)}
                className="relative group focus:outline-none rounded-full transition-transform hover:scale-110 cursor-pointer"
                title="Панель администратора"
              >
                {/* Avatar Circle */}
                <div className="w-11 h-11 rounded-full border-2 border-[#FF5A36] overflow-hidden bg-gradient-to-br from-orange-400 to-indigo-800 flex items-center justify-center shadow-md">
                  <span className="text-white font-extrabold text-xs select-none">
                    {profileName.split(" ").map(n => n[0]).join("")}
                  </span>
                </div>
                {/* Dynamic Active Green Online Dot on bottom-right margin */}
                <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-emerald-500 border-2 border-white ring-1 ring-emerald-300" />
              </button>

              {/* Collapsed floating menu overlay */}
              <AnimatePresence>
                {showProfileDrawer && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, x: 15 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.9, x: 15 }}
                    className="absolute left-16 bottom-4 w-60 bg-white border border-slate-200 rounded-xl shadow-2xl p-4 z-50 text-slate-800"
                  >
                    <h4 className="font-bold text-sm text-[#1E293B]">{profileName}</h4>
                    <p className="text-[10px] text-slate-400 leading-none mb-2">{profileRole} Литературный дом</p>
                    
                    <div className="space-y-1.5 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                      <div className="flex justify-between">
                        <span>Баланс:</span>
                        <span className="font-extrabold text-[#FF5A36]">{coinsCount} ₽</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Статус:</span>
                        <span className="text-emerald-600 font-bold">В сети</span>
                      </div>
                    </div>

                    <div className="mt-3.5 pt-2 border-t border-slate-100 space-y-1 text-xs">
                      <button 
                        onClick={() => { setCurrentTab("settings"); setShowProfileDrawer(false); }}
                        className={`w-full text-left py-1.5 px-2.5 rounded hover:bg-[#FF5A36]/10 hover:text-[#FF5A36] transition-colors flex items-center gap-2 font-bold text-slate-600 ${
                          currentTab === "settings" ? "text-[#FF5A36] bg-[#FF5A36]/10" : ""
                        }`}
                      >
                        <Settings className="h-3.5 w-3.5" /> Настройки profile
                      </button>
                      
                      <button 
                        onClick={() => { setCurrentTab("support"); setShowProfileDrawer(false); }}
                        className={`w-full text-left py-1.5 px-2.5 rounded hover:bg-[#FF5A36]/10 hover:text-[#FF5A36] transition-colors flex items-center gap-2 font-bold text-slate-600 ${
                          currentTab === "support" ? "text-[#FF5A36] bg-[#FF5A36]/10" : ""
                        }`}
                      >
                        <LifeBuoy className="h-3.5 w-3.5" /> Техподдержка
                      </button>

                      <button 
                        onClick={() => setShowProfileDrawer(false)}
                        className="w-full mt-1 py-1 px-2 border border-slate-200 text-slate-500 text-center rounded hover:bg-slate-50 text-[10px] cursor-pointer font-bold"
                      >
                        Скрыть
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            /* EXPANDED PROFILE CARD FOOTER */
            <div className="relative">
              <div 
                onClick={() => setShowProfileDrawer(!showProfileDrawer)}
                className="flex items-center gap-3 p-2 rounded-xl bg-white border border-slate-200 shadow-sm cursor-pointer hover:border-slate-300 hover:bg-slate-50/50 transition-all"
              >
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-800 font-bold text-xs select-none">
                    {profileName.split(" ").map(n => n[0]).join("")}
                  </div>
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate leading-none">{profileName}</p>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5">{profileRole}</p>
                </div>
                
                <div className="p-1 text-slate-400">
                  <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${showProfileDrawer ? "rotate-180" : ""}`} />
                </div>
              </div>

              {showProfileDrawer && (
                <div className="absolute bottom-16 left-0 right-0 bg-white border border-slate-200 rounded-xl p-3 shadow-xl space-y-1 text-xs z-50">
                  <div className="pb-1.5 border-b border-slate-100 mb-1.5 font-semibold">
                    <p className="text-slate-400 text-[10px]">Вход осуществлен как:</p>
                    <p className="font-semibold text-slate-800 truncate">{profileEmail}</p>
                  </div>
                  
                  <button 
                    onClick={() => { setCurrentTab("settings"); setShowProfileDrawer(false); }}
                    className={`w-full text-left py-1.5 px-2 hover:bg-[#FF5A36]/10 hover:text-[#FF5A36] rounded text-[11px] font-bold flex items-center gap-2 text-slate-700 transition-colors cursor-pointer ${
                      currentTab === "settings" ? "bg-[#FF5A36]/10 text-[#FF5A36]" : ""
                    }`}
                  >
                    <Settings className="h-3.5 w-3.5" /> Настройки профиля
                  </button>

                  <button 
                    onClick={() => { setCurrentTab("support"); setShowProfileDrawer(false); }}
                    className={`w-full text-left py-1.5 px-2 hover:bg-[#FF5A36]/10 hover:text-[#FF5A36] rounded text-[11px] font-bold flex items-center gap-2 text-slate-700 transition-colors cursor-pointer ${
                      currentTab === "support" ? "bg-[#FF5A36]/10 text-[#FF5A36]" : ""
                    }`}
                  >
                    <LifeBuoy className="h-3.5 w-3.5" /> Техподдержка
                  </button>

                  <div className="mt-3.5 pt-2.5 border-t border-slate-100 space-y-1.5 px-2 text-[10px] text-slate-400 font-semibold">
                    <div className="flex justify-between">
                      <span>Баланс:</span>
                      <span className="font-extrabold text-[#FF5A36]">{coinsCount} ₽</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* RIGHT WORKSPACE CANVASES WRAPPER */}
      <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden relative">
        
        {/* ----------------- TOP BRANDED HEADER (RECREATES RED IMAGE TOP BAR) ----------------- */}
        <header id="top-branding-header" className="h-[68px] bg-white border-b border-slate-200/80 sticky top-0 z-40 px-4 md:px-8 flex items-center justify-between select-none shadow-sm shadow-slate-100 shrink-0">
          
          {/* Left: Desktop Header horizontal navigation with mobile fallback logo */}
          <div className="flex items-center gap-4">
            {/* Sidebar toggle button (LayoutGrid "решетка" icon) */}
            <button 
              id="sidebar-toggle-grid-btn"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-[#FF5A36] hover:border-orange-200 transition-all cursor-pointer flex items-center justify-center shadow-sm shrink-0"
              title={sidebarCollapsed ? "Развернуть боковое меню" : "Свернуть боковое меню"}
            >
              <LayoutGrid className={`h-4.5 w-4.5 transition-transform duration-300 ${sidebarCollapsed ? "rotate-90 text-[#FF5A36]" : ""}`} />
            </button>

            <div className="flex md:hidden items-center gap-2.5 cursor-pointer">
              {/* Double bubble social logo from illustration - ONLY in mobile view in header */}
              <div className="w-[34px] h-[34px] bg-[#FF5A36] rounded-full flex items-center justify-center text-white font-black text-base shadow-md shadow-orange-500/15">
                Л
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-sm text-[#1E293B] tracking-tight leading-none">
                  Литературный дом
                </span>
                <span className="text-[9px] font-semibold text-slate-400">
                  Панель управления
                </span>
              </div>
            </div>

            {/* Desktop header horizontal navigation as in reference */}
            <nav className="hidden lg:flex items-center gap-1.5">
              {[
                { id: "news", label: "Новости" },
                { id: "calendar", label: "Мероприятия" },
                { id: "announcements", label: "Объявления" },
                { id: "members", label: "Участники" }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                    currentTab === item.id 
                      ? "bg-[#FF5A36]/10 text-[#FF5A36]" 
                      : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Right side: User welcome, search & support alerts */}
          <div className="flex items-center gap-4">
            
            {/* Header search bar */}
            <div className="hidden md:flex items-center gap-2 bg-slate-100/90 border border-slate-200 rounded-lg px-2.5 py-1.5 w-60 focus-within:ring-2 focus-within:ring-[#FF5A36]/20 transition-all">
              <Search className="h-4 w-4 text-slate-400 shrink-0" />
              <input 
                type="text" 
                placeholder="Поиск по системе..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none text-xs w-full text-slate-700 placeholder:text-slate-400"
              />
              {searchQuery && (
                <X className="h-3 w-3 text-slate-400 cursor-pointer" onClick={() => setSearchQuery("")} />
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Quick stats tokens */}
              <div className="hidden sm:flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 px-2.5 py-1 rounded-full text-xs font-bold" title="Получено коинов">
                <Coins className="h-3.5 w-3.5 text-amber-500" />
                <span>{coinsCount}</span>
              </div>

              {/* Quick chat icon */}
              <div 
                onClick={() => {
                  setCurrentTab("messenger");
                  addLog("Переход в чат поддержки ИИ", "ai");
                }}
                className="relative cursor-pointer hover:bg-slate-100 p-2 rounded-full transition-colors group"
                title="Чат поддержки"
              >
                <MessageSquare className="h-4.5 w-4.5 text-slate-500 group-hover:text-[#FF5A36] transition-colors" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500" />
              </div>

              {/* Marketplace basket icon */}
              <div 
                onClick={() => {
                  setCurrentTab("marketplace");
                  addLog("Переход в корзину маркетплейса", "general");
                }}
                className="relative cursor-pointer hover:bg-slate-100 p-2 rounded-full transition-colors group"
                title="Корзина маркетплейса"
              >
                <ShoppingCart className="h-4.5 w-4.5 text-slate-500 group-hover:text-[#FF5A36] transition-colors" />
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#FF5A36] text-[9px] font-bold text-white">
                  {marketplaceItems.filter(i => i.installed).length || 2}
                </span>
              </div>

              {/* Quick notification bell */}
              <div className="relative cursor-pointer hover:bg-slate-100 p-2 rounded-full transition-colors">
                <Bell className="h-4.5 w-4.5 text-slate-500" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500" />
              </div>



            </div>
          </div>
        </header>

        {/* Mobile menu toggle bar on phone header */}
        <div className="md:hidden flex items-center justify-between bg-white border-b border-slate-200/80 px-4 py-2 text-xs font-bold text-slate-600">
          <button 
            onClick={() => setMobileMenuOpen(true)}
            className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 py-1.5 px-3 rounded-lg text-slate-800"
          >
            <Menu className="h-4 w-4" /> Меню разделов
          </button>
          
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-[#FF5A36]/10 text-[#FF5A36] text-[10px] rounded">
              Мобильная админка
            </span>
          </div>
        </div>

        {/* Mobile menu drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <div className="fixed inset-0 bg-black/40 z-40 md:hidden animate-fade-in" onClick={() => setMobileMenuOpen(false)} />
              <motion.div 
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="fixed top-0 bottom-0 left-0 w-4/5 max-w-sm bg-white z-50 md:hidden flex flex-col p-5 shadow-2xl border-r border-slate-200"
              >
                <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#FF5A36] rounded-full flex items-center justify-center text-white font-black">
                      Л
                    </div>
                    <span className="font-bold text-sm text-[#1E293B]">Литературный дом Навигация</span>
                  </div>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-1 rounded hover:bg-slate-100">
                    <X className="h-5 w-5 text-slate-500" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-1">
                  {leftSidebarItems.map(item => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setCurrentTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl text-xs font-bold ${
                        currentTab === item.id 
                          ? "bg-[#FF5A36] text-white" 
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <item.icon className="h-4.5 w-4.5" />
                      <span>{item.title}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-800">
                    {profileName.split(" ").map(n => n[0]).join("")}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-800">{profileName}</h5>
                    <p className="text-[10px] text-slate-400">{profileEmail}</p>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* ================= RIGHT MASTER CANVAS (THE SOCIAL PROFILE INTERFACE) ================= */}
        <div className="flex-1 overflow-y-auto">
          
          {/* Cover Landscape and Profile Banner Card (Direct match of first reference image) */}
          <div className="bg-white border-b border-slate-200">
            <div className="max-w-[1240px] mx-auto pt-4 px-4 md:px-8">
              
              {/* Cover Image Container */}
              <div className="relative h-44 md:h-72 rounded-2xl overflow-hidden shadow-sm bg-gradient-to-tr from-slate-200 to-indigo-50">
                <img 
                  src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1240" 
                  alt="Литературный дом Горные рубежи" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/10" />
                <div className="absolute bottom-3 right-4 px-3 py-1 bg-black/40 backdrop-blur-md rounded-lg text-[10px] font-bold text-white tracking-widest uppercase select-none">
                  Обложка сообщества
                </div>
              </div>

              {/* Profile Details Overlay Section */}
              <div className="relative pb-6 pt-16 md:pt-4 flex flex-col md:flex-row items-center md:items-end justify-between px-2">
                
                {/* Floating Large Profile Picture */}
                <div className="absolute -top-12 md:-top-20 left-1/2 md:left-6 transform -translate-x-1/2 md:translate-x-0 w-28 h-28 md:w-[134px] md:h-[134px] rounded-2xl border-4 border-white overflow-hidden bg-gradient-to-tr from-amber-400 to-[#FF5A36] shadow-xl">
                  {/* High quality visual profile face placeholder or dynamic avatar */}
                  <div className="w-full h-full bg-[#ffeed1] flex flex-col items-center justify-center text-slate-800 font-extrabold select-none">
                    <span className="text-3xl md:text-4xl text-[#FF5A36]">
                      {profileName.split(" ").map(n => n[0]).join("")}
                    </span>
                    <span className="text-[10px] bg-[#FF5A36] text-white py-0.5 px-2 rounded-full absolute bottom-1 text-center truncate w-[90%] font-bold">
                      {profileRole}
                    </span>
                  </div>
                </div>

                {/* Profile Information */}
                <div className="md:ml-[160px] text-center md:text-left mt-3 md:mt-0 flex-1">
                  <div className="flex flex-col md:flex-row md:items-center gap-1.5 md:gap-3">
                    <h2 className="text-xl md:text-2xl font-black text-slate-800 leading-none">{profileName}</h2>
                    <span className="inline-flex self-center md:self-start items-center gap-1 py-0.5 px-2 bg-slate-100 text-[#FF5A36] border border-slate-200 text-[10px] font-bold rounded">
                      <Sliders className="h-3 w-3" /> @sergey_nikolaev
                    </span>
                  </div>



                  {/* Profile bio summary */}
                  <p className="text-slate-500 text-xs mt-2 max-w-[650px] leading-relaxed mx-auto md:mx-0">
                    {profileBio}
                  </p>


                </div>

                {/* Profile actions column */}
                <div className="mt-4 md:mt-0 flex items-center justify-center gap-2">
                  <button 
                    onClick={() => {
                      setCurrentTab("settings");
                      addLog("Переход в настройки профиля");
                    }}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-xs font-bold rounded-xl text-slate-600 cursor-pointer"
                  >
                    Редактировать
                  </button>
                  <button 
                    onClick={() => {
                      setCurrentTab("messenger");
                      addLog("Активирован ИИ ассистент");
                    }}
                    className="px-4 py-2 bg-[#FF5A36] hover:bg-[#ff4922] text-white text-xs font-extrabold rounded-xl shadow-md shadow-orange-500/10 cursor-pointer"
                  >
                    Запустить AI
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* ================= SOCIAL CORE 3-COLUMN LAYOUT ================= */}
          <div className="max-w-[1240px] mx-auto p-4 md:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
              
              {/* ------------ MIDDLE CORE TAB CONTAINER (DYNAMICS OR PANELS) ------------ */}
              <div className="lg:col-span-9 space-y-6">
                
                {/* ----------------- SUB-VIEW: TIMELINE ----------------- */}
                {currentTab === "timeline" && (
                  <div className="space-y-6">
                    {/* Share Post Textarea exactly as mockup */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                      <div className="flex gap-3">
                        <div className="w-[42px] h-[42px] rounded-full bg-gradient-to-tr from-[#FF5A36] to-amber-500 text-white font-bold flex items-center justify-center text-xs shrink-0 select-none">
                          {profileName.split(" ").map(n => n[0]).join("")}
                        </div>
                        
                        <form onSubmit={handleAddPost} className="flex-1 space-y-3">
                          <textarea
                            rows={3}
                            placeholder="Напишите здесь или упомяните кого-нибудь с '@'..."
                            value={newPostContent}
                            onChange={(e) => setNewPostContent(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs md:text-sm outline-none focus:ring-2 focus:ring-[#FF5A36]/20 placeholder:text-slate-400 text-slate-700 resize-none"
                          />
                          
                          <div className="flex justify-between items-center pt-1.5 border-t border-slate-100">
                            <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                              <Sparkles className="h-3.5 w-3.5 text-[#FF5A36]" /> Авторы получают +10 Coins за пост!
                            </span>
                            
                            <button
                              type="submit"
                              disabled={!newPostContent.trim()}
                              className="px-4 py-1.5 bg-[#FF5A36] hover:bg-[#ee4e2c] disabled:opacity-50 text-white text-xs font-black rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <Send className="h-3.5 w-3.5" /> Опубликовать
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>

                    {/* Social Network Feed Posts */}
                    <div className="space-y-4">
                      {posts.map(post => (
                        <div key={post.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2.5">
                              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs text-slate-700">
                                {post.author.split(" ").map(n => n[0]).join("")}
                              </div>
                              <div>
                                <h4 className="text-xs font-bold text-slate-800">{post.author}</h4>
                                <span className="text-[10px] text-slate-400 font-medium">{post.role} | {post.time}</span>
                              </div>
                            </div>

                            <button 
                              onClick={() => {
                                updatePosts(posts.filter(p => p.id !== post.id));
                                addLog("Пост был удален автором");
                              }}
                              className="p-1.5 text-slate-300 hover:text-rose-500 rounded-lg hover:bg-slate-50 transition-colors"
                              title="Удалить новость"
                            >
                              <Trash className="h-4 w-4" />
                            </button>
                          </div>

                          <p className="text-xs md:text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                            {post.content}
                          </p>

                          <div className="pt-2.5 border-t border-slate-100 flex items-center gap-4 text-xs font-bold">
                            <button 
                              onClick={() => handleLikePost(post.id)}
                              className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg transition-colors ${
                                post.hasLiked 
                                  ? "bg-rose-50 text-rose-600" 
                                  : "text-slate-400 hover:text-rose-600 hover:bg-slate-50"
                              }`}
                            >
                              <Heart className={`h-4 w-4 ${post.hasLiked ? "fill-current" : ""}`} />
                              <span>{post.likes}</span>
                            </button>

                            <button 
                              onClick={() => {
                                const comment = prompt("Введите текст комментария:");
                                if (comment) {
                                  alert("Комментарий будет сохранен после завершения модерации!");
                                }
                              }}
                              className="flex items-center gap-1.5 text-slate-400 hover:text-blue-600 py-1 px-2.5 rounded-lg hover:bg-slate-50"
                            >
                              <MessageSquare className="h-4 w-4" />
                              <span>{post.commentsCount}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                  </div>
                )}

                {/* ----------------- SUB-VIEW: DYNAMICS & DASHBOARD (FROM PREVIOUS TURNS) ----------------- */}
                {currentTab === "dashboard" && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
                      <div>
                        <h3 className="text-base font-extrabold text-[#1E293B]">Литературный дом | Мониторинг динамики роста</h3>
                        <p className="text-xs text-slate-400">График динамики роста вовлеченности ИИ-агентов за 2026 год</p>
                      </div>
                      
                      {/* Metric widgets */}
                      <span className="px-3 py-1 bg-[#FF5A36]/10 text-[#FF5A36] rounded font-bold text-xs whitespace-nowrap">
                        Статистика: Активна (+14% за сутки)
                      </span>
                    </div>

                    {/* Vector Growth Curve SVG exactly styled as image metrics */}
                    <div className="w-full h-80 relative bg-slate-50/50 rounded-xl p-4 border border-slate-100">
                      
                      {/* Interactive SVG graph */}
                      <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 500 200">
                        {/* Shaded Area under spline */}
                        <defs>
                          <linearGradient id="curveGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#FF5A36" stopOpacity="0.18" />
                            <stop offset="100%" stopColor="#FF5A36" stopOpacity="0.00" />
                          </linearGradient>
                        </defs>

                        {/* Graph grids */}
                        <line x1="0" y1="40" x2="500" y2="40" stroke="#e2e8f0" strokeDasharray="3 3" />
                        <line x1="0" y1="100" x2="500" y2="100" stroke="#e2e8f0" strokeDasharray="3 3" />
                        <line x1="0" y1="160" x2="500" y2="160" stroke="#e2e8f0" strokeDasharray="3 3" />

                        {/* Gradient path */}
                        <path 
                          d="M 0 180 Q 80 160, 150 120 T 300 80 T 450 30 L 500 30 L 500 200 L 0 200 Z" 
                          fill="url(#curveGrad)" 
                        />

                        {/* High-contrast growth line */}
                        <path 
                          d="M 0 180 Q 80 160, 150 120 T 300 80 T 450 30 L 500 30" 
                          fill="none" 
                          stroke="#FF5A36" 
                          strokeWidth="3.5" 
                          strokeLinecap="round"
                        />

                        {/* Pulse points representing landmarks */}
                        <circle cx="150" cy="120" r="5" fill="#FF5A36" stroke="#fff" strokeWidth="2" />
                        <circle cx="300" cy="80" r="5" fill="#FF5A36" stroke="#fff" strokeWidth="2" />
                        <circle cx="450" cy="30" r="6" fill="#1e1b4b" stroke="#FF5A36" strokeWidth="2.5" />
                        
                        <text x="160" y="115" fill="#475569" className="text-[10px] font-bold">1 кв.</text>
                        <text x="310" y="75" fill="#475569" className="text-[10px] font-bold">2 кв.</text>
                        <text x="410" y="25" fill="#FF5A36" className="text-[10px] font-extrabold">+12 новых уст.</text>
                      </svg>

                      {/* Timeline bottom titles */}
                      <div className="absolute bottom-2 left-4 right-4 flex justify-between text-[10px] font-extrabold text-slate-400">
                        <span>ЯНВ</span>
                        <span>МАР</span>
                        <span>МАЙ (ТЕКУЩИЙ)</span>
                        <span>ИЮЛ</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-center">
                        <span className="text-[10px] text-slate-400 font-bold block">Пользователи за 24ч</span>
                        <strong className="text-base text-slate-800 font-extrabold">+12 активных</strong>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-center">
                        <span className="text-[10px] text-slate-400 font-bold block">Всего зарегистрировано</span>
                        <strong className="text-base text-slate-800 font-extrabold">{users.length} участников</strong>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-center">
                        <span className="text-[10px] text-slate-400 font-bold block">Продукты воронки</span>
                        <strong className="text-base text-slate-800 font-extrabold">{crmDeals.length} сделок</strong>
                      </div>
                    </div>
                  </div>
                )}

                {/* ----------------- SUB-VIEW: MEMBER REGISTRY (УЧАСТНИКИ) ----------------- */}
                {currentTab === "members" && (
                  <div className="space-y-6">
                    {/* Header */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-800">Участники сообщества Литературный дом</h3>
                        <p className="text-xs text-slate-400">Интерактивный каталог профилей, статусы в сети и реестр интеграторов</p>
                      </div>

                      <div className="flex gap-2 w-full md:w-auto">
                        <input 
                          type="text" 
                          placeholder="Поиск по имени, роли..." 
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="flex-1 md:w-56 px-3 py-1.5 bg-slate-50 border border-slate-200 text-xs rounded-xl outline-none focus:ring-2 focus:ring-[#FF5A36]/20 placeholder:text-slate-400"
                        />
                        <button 
                          onClick={() => setAddUserOpen(!addUserOpen)}
                          className="px-3.5 py-1.5 bg-[#FF5A36] hover:bg-[#eb4c29] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                        >
                          <UserPlus className="h-4 w-4" /> Добавить
                        </button>
                      </div>
                    </div>

                    {/* Pop-up form drawer inline for adding user */}
                    <AnimatePresence>
                      {addUserOpen && (
                        <motion.form 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          onSubmit={(e: React.FormEvent) => {
                            handleAddUser(e);
                            addLog(`Зарегистрирован новый участник: ${newUserName}`, "users");
                          }}
                          className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4 overflow-hidden"
                        >
                          <h4 className="text-xs font-black tracking-wider text-[#FF5A36] uppercase">Регистрация нового участника</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">ФИО СОТРУДНИКА</label>
                              <input 
                                type="text" 
                                placeholder="Сергей Смирнов..." 
                                value={newUserName}
                                onChange={(e) => setNewUserName(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">ЭЛЕКТРОННАЯ ПОЧТА</label>
                              <input 
                                type="email" 
                                placeholder="smirnov@cpir.ru" 
                                value={newUserEmail}
                                onChange={(e) => setNewUserEmail(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10"
                                required
                              />
                            </div>
                          </div>

                          <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">ДОСТУПНАЯ РОЛЬ</label>
                              <select 
                                value={newUserRole} 
                                onChange={(e) => setNewUserRole(e.target.value)}
                                className="p-1.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none"
                              >
                                <option value="Администратор">Администратор</option>
                                <option value="Интегратор">Интегратор</option>
                                <option value="Контент-менеджер">Контент-менеджер</option>
                                <option value="Аналитик">Аналитик</option>
                                <option value="Пользователь">Пользователь</option>
                              </select>
                            </div>

                            <div className="flex gap-2">
                              <button 
                                type="button" 
                                onClick={() => setAddUserOpen(false)}
                                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-600 transition-colors"
                              >
                                Отмена
                              </button>
                              <button 
                                type="submit" 
                                className="px-4 py-1.5 bg-[#FF5A36] text-white rounded-xl text-xs font-bold hover:bg-[#eb4c29] transition-colors"
                              >
                                Подтвердить
                              </button>
                            </div>
                          </div>
                        </motion.form>
                      )}
                    </AnimatePresence>

                    {/* Premium Grid: Visual Catalog of Participants */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredUsers.map(user => (
                        <div 
                          key={user.id} 
                          className="bg-white border border-slate-200/90 rounded-2xl p-5 hover:border-[#FF5A36]/40 hover:shadow-md transition-all duration-300 relative flex flex-col justify-between group"
                        >
                          {/* Online indicator */}
                          <div className="absolute top-4 right-4 flex items-center gap-1.5">
                            <span className={`h-2 w-2 rounded-full ${user.isOnline ? "bg-emerald-500 animate-pulse" : "bg-slate-300"}`} />
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
                              {user.isOnline ? "в сети" : "офлайн"}
                            </span>
                          </div>

                          <div className="space-y-4 mb-4">
                            {/* Profile Header Block */}
                            <div className="flex items-center gap-3.5">
                              <div className="relative">
                                <div className="w-[52px] h-[52px] rounded-full bg-gradient-to-tr from-slate-100 to-slate-200/50 border border-slate-200 flex items-center justify-center font-black text-lg text-slate-700 shadow-sm select-none">
                                  {user.name.split(" ").map(n => n[0]).join("")}
                                </div>
                                <span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${user.isOnline ? "bg-emerald-500" : "bg-slate-400"}`} />
                              </div>
                              
                              <div className="min-w-0">
                                <h4 className="text-xs font-black text-slate-800 leading-tight group-hover:text-[#FF5A36] transition-colors truncate">
                                  {user.name}
                                </h4>
                                <p className="text-[10px] text-slate-400 font-bold tracking-wide mt-0.5 uppercase">
                                  {user.role}
                                </p>
                              </div>
                            </div>

                            {/* Info Rows */}
                            <div className="text-[11px] space-y-1.5 border-t border-b border-slate-100 py-3">
                              <div className="flex justify-between">
                                <span className="text-slate-400">Email:</span>
                                <span className="font-semibold text-slate-600 truncate max-w-[130px]" title={user.email}>{user.email}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">ID Интегратора:</span>
                                <span className="font-mono text-[10px] text-[#FF5A36] font-bold">#CP-{1000 + parseInt(user.id || "1")}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">Статус аккаунта:</span>
                                <span className={`px-2 py-0.2 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                                  user.status === "active" 
                                    ? "bg-emerald-50 text-emerald-600" 
                                    : user.status === "suspended" 
                                      ? "bg-rose-50 text-rose-500" 
                                      : "bg-amber-50 text-amber-600"
                                }`}>
                                  {user.status === "active" ? "активен" : user.status === "suspended" ? "заблокирован" : "неактивен"}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Quick Interactive Actions */}
                          <div className="grid grid-cols-2 gap-2 mt-auto">
                            <button 
                              onClick={() => setSelectedProfile(user)}
                              className="py-1.5 px-3 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 text-slate-600 text-[11px] font-bold rounded-xl transition-colors cursor-pointer"
                            >
                              Профиль
                            </button>
                            <button 
                              onClick={() => {
                                alert(`Диалог с ${user.name} открыт в защищенном канале связи Литературный дом.`);
                                addLog(`Создан защищенный чат с интегратором ${user.name}`, "users");
                              }}
                              className="py-1.5 px-3 bg-[#FF5A36]/10 hover:bg-[#FF5A36]/15 text-[#FF5A36] text-[11px] font-bold rounded-xl transition-colors cursor-pointer"
                            >
                              Написать
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Interactive Profile Details Modal Dialog Window */}
                    <AnimatePresence>
                      {selectedProfile && (
                        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                          <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative space-y-5"
                          >
                            <button 
                              onClick={() => setSelectedProfile(null)}
                              className="absolute top-4 right-4 p-1 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
                            >
                              <X className="h-5 w-5" />
                            </button>

                            <div className="text-center space-y-3">
                              <div className="w-[72px] h-[72px] rounded-full bg-gradient-to-tr from-orange-400 to-indigo-500 text-white font-black text-2xl flex items-center justify-center mx-auto shadow-md">
                                {selectedProfile.name.split(" ").map(n => n[0]).join("")}
                              </div>
                              <div>
                                <h3 className="text-sm font-black text-slate-800">{selectedProfile.name}</h3>
                                <span className="inline-block bg-[#FF5A36]/15 text-[#FF5A36] px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mt-1">
                                  {selectedProfile.role}
                                </span>
                              </div>
                            </div>

                            <p className="text-xs text-slate-500 text-center leading-relaxed italic px-4">
                              &ldquo;Занимается развитием интеграционных сервисов, поддержкой общих стандартов документооборота и автоматизации CRM в рамках контура Литературный дом.&rdquo;
                            </p>

                            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2.5 text-xs">
                              <div className="flex justify-between">
                                <span className="text-slate-400">ID пользователя:</span>
                                <span className="font-mono text-[#FF5A36] font-bold">#US-{1024 + parseInt(selectedProfile.id || "1")}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">Статус цифровой подписи (Литературный дом):</span>
                                <span className="text-emerald-600 font-bold flex items-center gap-1">
                                  <Check className="h-3 w-3" /> Верифицирована
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">Дата регистрации:</span>
                                <span className="font-semibold text-slate-600">{selectedProfile.registeredDate || "2026-02-15"}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">Личный баланс Coins:</span>
                                <span className="font-extrabold text-[#FF5A36]">+320 CP</span>
                              </div>
                            </div>

                            <div className="flex justify-end gap-2.5">
                              <button 
                                onClick={() => {
                                  alert(`Запрос на верификацию направлен.`);
                                }}
                                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl transition-colors"
                              >
                                Перепроверить
                              </button>
                              <button 
                                onClick={() => {
                                  alert(`Цифровое досье участника ${selectedProfile.name} успешно выгружено.`);
                                  setSelectedProfile(null);
                                }}
                                className="px-4 py-2 bg-[#FF5A36] text-white text-xs font-bold rounded-xl hover:bg-[#eb4c29] transition-colors"
                              >
                                Экспорт досье
                              </button>
                            </div>
                          </motion.div>
                        </div>
                      )}
                    </AnimatePresence>

                    {/* Collapsible Admin Panel Accordion Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200">
                      <div className="p-5 border-b border-rose-100 flex items-center justify-between bg-rose-50/50 rounded-t-2xl">
                        <div className="flex items-center gap-2">
                          <Sliders className="h-4.5 w-4.5 text-[#FF5A36]" />
                          <div>
                            <h4 className="text-xs font-black tracking-wider text-slate-800 uppercase">Администрирование реестра (CRM & Доступы)</h4>
                            <p className="text-[10px] text-slate-400">Быстрый контроль статусов блокировок, ролей и удалений участников</p>
                          </div>
                        </div>
                      </div>

                      <div className="p-5 space-y-3">
                        <div className="space-y-2.5">
                          {filteredUsers.map(user => (
                            <div key={user.id} className="p-3 bg-slate-50/50 hover:bg-slate-50 rounded-xl border border-slate-100 transition-colors flex items-center justify-between gap-4">
                              <div className="flex items-center gap-3">
                                <div className="w-[36px] h-[36px] rounded-full bg-slate-200 flex items-center justify-center font-extrabold text-slate-600 text-xs shadow-xs select-none">
                                  {user.name.split(" ").map(n => n[0]).join("")}
                                </div>
                                <div>
                                  <h4 className="text-xs font-bold text-slate-800 leading-tight">{user.name}</h4>
                                  <p className="text-[10px] text-slate-400 mt-0.5">{user.email} | {user.role}</p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => {
                                    toggleUserStatus(user.id);
                                    addLog(`Изменен статус блокировки для ${user.name}`, "users");
                                  }}
                                  className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wide cursor-pointer ${
                                    user.status === "active" 
                                      ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                                      : user.status === "suspended" 
                                        ? "bg-rose-50 text-rose-700 border border-rose-100"
                                        : "bg-amber-50 text-amber-700 border border-amber-100"
                                  }`}
                                  title="Нажмите для переключения роли"
                                >
                                  {user.status}
                                </button>

                                <button 
                                  onClick={() => {
                                    handleRemoveUser(user.id);
                                    addLog(`Пользователь ${user.name} исключен из системы`, "users");
                                  }}
                                  className="p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                  title="Исключить пользователя"
                                >
                                  <Trash className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                  </div>
                )}


                {/* ----------------- SUB-VIEW: INBOX (ИНБОКС АГЕНТА) ----------------- */}
                {currentTab === "inbox" && (
                  <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-800">Инбокс агента</h3>
                        <p className="text-xs text-slate-400">Предложения и рекомендации ИИ-агента</p>
                      </div>
                    </div>

                    <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center space-y-4">
                      <div className="w-16 h-16 rounded-2xl bg-orange-50 flex items-center justify-center mx-auto">
                        <Inbox className="h-8 w-8 text-[#FF5A36]" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-700">Нет ожидающих предложений</h4>
                      <p className="text-xs text-slate-400 max-w-md mx-auto">
                        ИИ-агент анализирует вашу активность и будет присылать сюда рекомендации по оптимизации CRM, контента и автоматизации.
                      </p>
                      <div className="flex flex-wrap justify-center gap-3 pt-2">
                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-left w-56">
                          <Bot className="h-5 w-5 text-[#FF5A36] mb-2" />
                          <p className="text-[11px] font-bold text-slate-700">Анализ воронки продаж</p>
                          <p className="text-[10px] text-slate-400 mt-1">Агент анализирует сделки и предлагает оптимизации</p>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-left w-56">
                          <Zap className="h-5 w-5 text-amber-500 mb-2" />
                          <p className="text-[11px] font-bold text-slate-700">Автоматизация контента</p>
                          <p className="text-[10px] text-slate-400 mt-1">Генерация новостей и постов на основе данных CRM</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ----------------- SUB-VIEW: PLUGINS (ПЛАГИНЫ) ----------------- */}
                {currentTab === "plugins" && (
                  <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-800">Плагины системы</h3>
                        <p className="text-xs text-slate-400">Установленные модули и расширения платформы</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                        <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center mb-3">
                          <Star className="h-5 w-5 text-amber-600" />
                        </div>
                        <h3 className="font-semibold text-sm mb-1">Membership</h3>
                        <p className="text-xs text-slate-400">Книжная полка, подписки, управление читателями</p>
                        <span className="inline-block mt-3 px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded text-[9px] font-black uppercase tracking-wide">Активен</span>
                      </div>
                      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                        <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center mb-3">
                          <Share2 className="h-5 w-5 text-purple-600" />
                        </div>
                        <h3 className="font-semibold text-sm mb-1">Social</h3>
                        <p className="text-xs text-slate-400">Лента, рецензии, социальные взаимодействия</p>
                        <span className="inline-block mt-3 px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded text-[9px] font-black uppercase tracking-wide">Активен</span>
                      </div>
                      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center mb-3">
                          <FileText className="h-5 w-5 text-blue-600" />
                        </div>
                        <h3 className="font-semibold text-sm mb-1">Documents</h3>
                        <p className="text-xs text-slate-400">Документооборот, цифровые подписи, регламенты</p>
                        <span className="inline-block mt-3 px-2 py-0.5 bg-slate-100 text-slate-500 border border-slate-200 rounded text-[9px] font-black uppercase tracking-wide">Не установлен</span>
                      </div>
                      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                        <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center mb-3">
                          <TrendingUp className="h-5 w-5 text-green-600" />
                        </div>
                        <h3 className="font-semibold text-sm mb-1">CRM Analytics</h3>
                        <p className="text-xs text-slate-400">Продвинутая аналитика воронок и отчетность</p>
                        <span className="inline-block mt-3 px-2 py-0.5 bg-slate-100 text-slate-500 border border-slate-200 rounded text-[9px] font-black uppercase tracking-wide">Не установлен</span>
                      </div>
                    </div>
                  </div>
                )}
                {/* ----------------- SUB-VIEW: NEWS (НОВОСТИ) ----------------- */}
                {currentTab === "news" && (
                  <div className="space-y-6">
                    {/* Header Announcement Board */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-800">Новости и Системный Лентограф</h3>
                        <p className="text-xs text-slate-400">Лента активности экосистемы, ИИ-агентов, CRM транзакций и операций</p>
                      </div>

                      {/* Filter category badges */}
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { id: "all", label: "Все" },
                          { id: "crm", label: "Финансы" },
                          { id: "users", label: "Интеграторы" },
                          { id: "ai", label: "ИИ" },
                          { id: "docs", label: "Документы" },
                          { id: "general", label: "Общие" }
                        ].map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => setNewsFilter(cat.id)}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                              newsFilter === cat.id
                                ? "bg-[#FF5A36] text-white"
                                : "bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                            }`}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Inline Form to publish news announcement */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                      <h4 className="text-xs font-black tracking-wider text-[#FF5A36] uppercase flex items-center gap-2">
                        <Newspaper className="h-4 w-4" /> Опубликовать новость / событие в логгер
                      </h4>
                      
                      <form 
                        onSubmit={(e: React.FormEvent) => {
                          e.preventDefault();
                          if (!newLogText.trim()) return;
                          addLog(newLogText, newLogCategory);
                          setNewLogText("");
                          alert("Событие мгновенно записано в распределенный логгер новостей Литературный дом!");
                        }}
                        className="space-y-3"
                      >
                        <div className="flex flex-col md:flex-row gap-3">
                          <input
                            type="text"
                            placeholder="Например: Успешно внедрена автоматическая скоринг-модель в CRM для сделок..."
                            value={newLogText}
                            onChange={(e) => setNewLogText(e.target.value)}
                            className="flex-1 p-2.5 bg-slate-50 border border-slate-200 text-xs rounded-xl outline-none focus:ring-2 focus:ring-[#FF5A36]/20 placeholder:text-slate-400 text-slate-700"
                            required
                          />
                          
                          <select
                            value={newLogCategory}
                            onChange={(e) => setNewLogCategory(e.target.value as any)}
                            className="p-2 bg-slate-50 border border-slate-200 text-xs font-bold text-slate-500 rounded-xl outline-none shrink-0"
                          >
                            <option value="general">Категория: Общее</option>
                            <option value="crm">Категория: Финансы & CRM</option>
                            <option value="users">Категория: Интеграторы</option>
                            <option value="ai">Категория: ИИ Ассистент</option>
                            <option value="docs">Категория: Документооборот</option>
                          </select>

                          <button
                            type="submit"
                            className="px-5 py-2.5 bg-[#FF5A36] hover:bg-[#eb4c29] text-white text-xs font-extrabold rounded-xl shrink-0 transition-colors cursor-pointer"
                          >
                            Опубликовать
                          </button>
                        </div>
                      </form>
                    </div>

                    {/* Timeline Log Outputs precisely representing "Latest Updates" inside a robust page */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
                      <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                        <h4 className="text-xs font-black tracking-wider text-slate-400 uppercase">Исторический стек логов активности</h4>
                        <button 
                          onClick={() => {
                            setLogs([
                              { id: "l1", text: "Стек логов очищен администратором", time: getSafeTimeString(), category: "general" }
                            ]);
                          }}
                          className="text-[10px] text-slate-400 font-bold hover:text-rose-500 cursor-pointer"
                        >
                          Очистить логи
                        </button>
                      </div>

                      <div className="space-y-4">
                        {logs
                          .filter(log => newsFilter === "all" || log.category === newsFilter)
                          .map((log, index) => {
                            // Style settings based on category
                            const isCrm = log.category === "crm";
                            const isUsers = log.category === "users";
                            const isAi = log.category === "ai";
                            const isDocs = log.category === "docs";

                            let iconComponent = <Newspaper className="h-4 w-4 text-slate-500" />;
                            let tagLabel = "Общее";
                            let tagStyle = "bg-slate-50 text-slate-500 border-slate-100";

                            if (isCrm) {
                              iconComponent = <TrendingUp className="h-4 w-4 text-[#FF5A36]" />;
                              tagLabel = "Финансы & CRM";
                              tagStyle = "bg-orange-50 text-[#FF5A36] border-orange-100";
                            } else if (isUsers) {
                              iconComponent = <Users className="h-4 w-4 text-emerald-500" />;
                              tagLabel = "Интеграторы";
                              tagStyle = "bg-emerald-50 text-emerald-600 border-emerald-100";
                            } else if (isAi) {
                              iconComponent = <Bot className="h-4 w-4 text-indigo-500" />;
                              tagLabel = "ИИ Ассистент";
                              tagStyle = "bg-indigo-50 text-indigo-600 border-indigo-100";
                            } else if (isDocs) {
                              iconComponent = <FileText className="h-4 w-4 text-amber-500" />;
                              tagLabel = "Документооборот";
                              tagStyle = "bg-amber-50 text-amber-600 border-amber-100";
                            }

                            return (
                              <motion.div 
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                key={log.id} 
                                className="flex gap-4 p-4 hover:bg-slate-50 rounded-xl border border-slate-100/80 transition-colors"
                              >
                                <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl shrink-0 h-10 w-10 flex items-center justify-center">
                                  {iconComponent}
                                </div>

                                <div className="flex-1 min-w-0 space-y-1">
                                  <div className="flex items-center gap-2">
                                    <span className={`px-2 py-0.2 rounded-full text-[9px] font-black uppercase tracking-wider border ${tagStyle}`}>
                                      {tagLabel}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-bold">{log.time}</span>
                                  </div>

                                  <p className="text-xs font-bold text-slate-700 leading-relaxed whitespace-pre-wrap">
                                    {log.text}
                                  </p>
                                </div>

                                <div className="shrink-0 flex items-center">
                                  <button
                                    onClick={() => {
                                      setLogs(prev => prev.filter(item => item.id !== log.id));
                                    }}
                                    className="p-1 hover:bg-slate-100 text-slate-300 hover:text-rose-500 rounded"
                                    title="Удалить из ленты"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </motion.div>
                            );
                          })}

                        {logs.filter(log => newsFilter === "all" || log.category === newsFilter).length === 0 && (
                          <div className="text-center py-8 text-slate-400 space-y-2">
                            <Newspaper className="h-8 w-8 mx-auto text-slate-200" />
                            <p className="text-xs font-bold">Нет событий в данной категории</p>
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                )}

                {/* ----------------- SUB-VIEW: ANNOUNCEMENTS (ОБЪЯВЛЕНИЯ) ----------------- */}
                {currentTab === "announcements" && (
                  <div className="space-y-6">
                    {/* Header */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-800">Объявления консорциума Литературный дом</h3>
                        <p className="text-xs text-slate-400">Корпоративные анонсы, предложения кооперации и технические объявления</p>
                      </div>

                      <div className="flex gap-2 w-full md:w-auto">
                        <button 
                          onClick={() => setAddAnnouncementOpen(!addAnnouncementOpen)}
                          className="px-4 py-2 bg-[#FF5A36] hover:bg-[#eb4c29] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                        >
                          <Megaphone className="h-4 w-4" /> Подать объявление
                        </button>
                      </div>
                    </div>

                    {/* Pop-up form inline drawer for adding announcement */}
                    <AnimatePresence>
                      {addAnnouncementOpen && (
                        <motion.form 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          onSubmit={(e: React.FormEvent) => {
                            e.preventDefault();
                            if (!newAnnTitle || !newAnnContent) return;
                            const newAnn: AnnouncementItem = {
                              id: generateSafeId("ann"),
                              title: newAnnTitle,
                              category: newAnnCategory,
                              content: newAnnContent,
                              author: profileName,
                              date: new Date().toISOString().split('T')[0]
                            };
                            setAnnouncements([newAnn, ...announcements]);
                            addLog(`Опубликовано объявление: ${newAnnTitle}`, "general");
                            setNewAnnTitle("");
                            setNewAnnContent("");
                            setAddAnnouncementOpen(false);
                            alert("Ваше объявление успешно опубликовано в ленте Литературный дом!");
                          }}
                          className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4 overflow-hidden"
                        >
                          <h4 className="text-xs font-black tracking-wider text-[#FF5A36] uppercase">Форма публикации объявления</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">ЗАГОЛОВОК ОБЪЯВЛЕНИЯ</label>
                              <input 
                                type="text" 
                                placeholder="Например: Аренда ИТ-оборудования..." 
                                value={newAnnTitle}
                                onChange={(e) => setNewAnnTitle(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">КАТЕГОРИЯ</label>
                              <select 
                                value={newAnnCategory}
                                onChange={(e) => setNewAnnCategory(e.target.value as any)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none"
                              >
                                <option value="Важное">Важное</option>
                                <option value="Сотрудничество">Сотрудничество</option>
                                <option value="Мероприятия">Мероприятия</option>
                                <option value="Прочее">Прочее</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">СОДЕРЖАНИЕ ОБЪЯВЛЕНИЯ</label>
                            <textarea 
                              placeholder="Опишите детали вашего коммерческого предложения или анонса..." 
                              value={newAnnContent}
                              onChange={(e) => setNewAnnContent(e.target.value)}
                              rows={3}
                              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10 resize-none"
                              required
                            />
                          </div>

                          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                            <button 
                              type="button" 
                              onClick={() => setAddAnnouncementOpen(false)}
                              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-600 transition-colors"
                            >
                              Отмена
                            </button>
                            <button 
                              type="submit" 
                              className="px-4 py-1.5 bg-[#FF5A36] text-white rounded-xl text-xs font-bold hover:bg-[#eb4c29] transition-colors"
                            >
                              Опубликовать
                            </button>
                          </div>
                        </motion.form>
                      )}
                    </AnimatePresence>

                    {/* Announcement Cards Stack */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {announcements.map((ann, idx) => {
                        let badgeColor = "bg-rose-50 text-rose-600 border-rose-100";
                        if (ann.category === "Сотрудничество") badgeColor = "bg-indigo-50 text-indigo-600 border-indigo-100";
                        if (ann.category === "Мероприятия") badgeColor = "bg-emerald-50 text-emerald-600 border-emerald-100";
                        if (ann.category === "Прочее") badgeColor = "bg-slate-100 text-slate-600 border-slate-200";

                        return (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            key={ann.id}
                            className="bg-white border border-slate-200/80 rounded-2xl p-5 hover:border-[#FF5A36]/40 hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                          >
                            <div className="space-y-3.5">
                              <div className="flex justify-between items-start gap-2">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${badgeColor}`}>
                                  {ann.category}
                                </span>
                                <span className="text-[10px] text-slate-400 font-bold">{ann.date}</span>
                              </div>

                              <div>
                                <h4 className="text-xs font-black text-slate-800 leading-snug hover:text-[#FF5A36] transition-colors">
                                  {ann.title}
                                </h4>
                                <p className="text-[11px] text-slate-500 leading-relaxed mt-2">
                                  {ann.content}
                                </p>
                              </div>
                            </div>

                            <div className="pt-4 mt-4 border-t border-slate-100 flex justify-between items-center">
                              <span className="text-[10px] text-slate-400 font-bold">Автор: <strong className="text-slate-600">{ann.author}</strong></span>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => {
                                    alert(`Запрос на связь с автором ${ann.author} отправлен в защищенном контуре.`);
                                    addLog(`Запрошена связь по объявлению "${ann.title}"`, "general");
                                  }}
                                  className="px-3 py-1 bg-[#FF5A36]/10 hover:bg-[#FF5A36]/15 text-[#FF5A36] text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                                >
                                  Связаться
                                </button>
                                <button
                                  onClick={() => {
                                    setAnnouncements(announcements.filter(item => item.id !== ann.id));
                                    addLog(`Удалено объявление: "${ann.title}"`, "general");
                                  }}
                                  className="p-1 hover:bg-rose-50 text-slate-300 hover:text-rose-600 rounded transition-colors"
                                  title="Удалить объявление"
                                >
                                  <Trash className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ----------------- SUB-VIEW: VACANCIES (ВАКАНСИИ) ----------------- */}
                {currentTab === "vacancies" && (
                  <div className="space-y-6">
                    {/* Header */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-800">Вакансии и Карьерный Хаб</h3>
                        <p className="text-xs text-slate-400">Актуальные карьерные вызовы, проектная работа и предложения от участников Литературный дом</p>
                      </div>

                      <div className="flex gap-2 w-full md:w-auto">
                        <button 
                          onClick={() => setAddVacancyOpen(!addVacancyOpen)}
                          className="px-4 py-2 bg-[#FF5A36] hover:bg-[#eb4c29] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                        >
                          <Briefcase className="h-4 w-4" /> Разместить вакансию
                        </button>
                      </div>
                    </div>

                    {/* Pop-up form inline drawer for adding vacancy */}
                    <AnimatePresence>
                      {addVacancyOpen && (
                        <motion.form 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          onSubmit={(e: React.FormEvent) => {
                            e.preventDefault();
                            if (!newVacTitle || !newVacCompany || !newVacSalary) return;
                            const newVac: VacancyItem = {
                              id: generateSafeId("vac"),
                              title: newVacTitle,
                              company: newVacCompany,
                              salary: newVacSalary,
                              type: newVacType,
                              desc: newVacDesc,
                              applied: false
                            };
                            setVacancies([newVac, ...vacancies]);
                            addLog(`Опубликована вакансия: ${newVacTitle} в ${newVacCompany}`, "users");
                            setNewVacTitle("");
                            setNewVacCompany("");
                            setNewVacSalary("");
                            setNewVacDesc("");
                            setAddVacancyOpen(false);
                            alert("Ваша вакансия успешно размещена на карьерной витрине Литературный дом!");
                          }}
                          className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4 overflow-hidden"
                        >
                          <h4 className="text-xs font-black tracking-wider text-[#FF5A36] uppercase">Форма размещения вакансии</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">НАЗВАНИЕ ДОЛЖНОСТИ</label>
                              <input 
                                type="text" 
                                placeholder="Например: DevOps Инженер..." 
                                value={newVacTitle}
                                onChange={(e) => setNewVacTitle(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">РАБОТОДАТЕЛЬ / КОМПАНИЯ</label>
                              <input 
                                type="text" 
                                placeholder="Филиал Литературный дом, АО СвязьИнвест..." 
                                value={newVacCompany}
                                onChange={(e) => setNewVacCompany(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">БЮДЖЕТ / ЗАРПЛАТА</label>
                              <input 
                                type="text" 
                                placeholder="Например: 150 000 - 200 000 ₽" 
                                value={newVacSalary}
                                onChange={(e) => setNewVacSalary(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">ТИП ЗАНЯТОСТИ</label>
                              <select 
                                value={newVacType}
                                onChange={(e) => setNewVacType(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none"
                              >
                                <option value="Полный день">Полный день</option>
                                <option value="Проектная работа">Проектная работа</option>
                                <option value="Удаленно">Удаленно</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">ОПИСАНИЕ ОБЯЗАННОСТЕЙ И ТРЕБОВАНИЙ</label>
                            <textarea 
                              placeholder="Кратко изложите требования к стеку кандидатов, решаемые задачи и корпоративные условия..." 
                              value={newVacDesc}
                              onChange={(e) => setNewVacDesc(e.target.value)}
                              rows={3}
                              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10 resize-none"
                              required
                            />
                          </div>

                          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                            <button 
                              type="button" 
                              onClick={() => setAddVacancyOpen(false)}
                              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-600 transition-colors"
                            >
                              Отмена
                            </button>
                            <button 
                              type="submit" 
                              className="px-4 py-1.5 bg-[#FF5A36] text-white rounded-xl text-xs font-bold hover:bg-[#eb4c29] transition-colors"
                            >
                              Разместить
                            </button>
                          </div>
                        </motion.form>
                      )}
                    </AnimatePresence>

                    {/* Vacancy Cards */}
                    <div className="space-y-4">
                      {vacancies.map((vac, idx) => (
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          key={vac.id}
                          className="bg-white border border-slate-200/80 rounded-2xl p-5 hover:border-[#FF5A36]/30 transition-all flex flex-col md:flex-row justify-between gap-4"
                        >
                          <div className="space-y-2.5 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-orange-50 text-[#FF5A36] border border-orange-100">
                                {vac.type}
                              </span>
                              <span className="text-xs font-extrabold text-slate-700">{vac.company}</span>
                            </div>

                            <h4 className="text-xs font-black text-slate-800 leading-tight">
                              {vac.title}
                            </h4>

                            <p className="text-[11px] text-slate-500 leading-relaxed max-w-2xl">
                              {vac.desc}
                            </p>
                          </div>

                          <div className="shrink-0 flex flex-row md:flex-col justify-between items-end gap-3 border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-5 min-w-[150px]">
                            <div className="text-right">
                              <span className="text-[9px] text-slate-400 font-bold uppercase block">Оклад / Бюджет</span>
                              <span className="text-xs font-extrabold text-[#FF5A36]">{vac.salary}</span>
                            </div>

                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  const updated = vacancies.map(v => v.id === vac.id ? { ...v, applied: !v.applied } : v);
                                  setVacancies(updated);
                                  if (!vac.applied) {
                                    addLog(`Отправлен карьерный отклик на роль "${vac.title}"`, "users");
                                    alert("Ваш профиль и цифровое резюме автоматически отправлены на скоринг работодателю!");
                                  } else {
                                    addLog(`Отозван отклик на роль "${vac.title}"`, "users");
                                  }
                                }}
                                className={`px-4 py-1.5 text-[11px] font-bold rounded-xl transition-all cursor-pointer ${
                                  vac.applied 
                                    ? "bg-emerald-500 text-white hover:bg-emerald-600"
                                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200"
                                }`}
                              >
                                {vac.applied ? "Вы заинтересованы" : "Откликнуться"}
                              </button>
                              <button
                                onClick={() => {
                                  setVacancies(vacancies.filter(item => item.id !== vac.id));
                                  addLog(`Снята с публикации вакансия "${vac.title}"`, "users");
                                }}
                                className="p-1.5 hover:bg-rose-50 text-slate-300 hover:text-rose-500 rounded-lg transition-colors border border-transparent hover:border-rose-100"
                                title="Снять вакансию"
                              >
                                <Trash className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ----------------- SUB-VIEW: PROJECTS (ПРОЕКТЫ) ----------------- */}
                {currentTab === "projects" && (
                  <div className="space-y-6">
                    {/* Header */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-800">Проекты и Системный контроль инициатив</h3>
                        <p className="text-xs text-slate-400">Проведение совместных разработок, статус дорожной карты и прогресс консорциумов</p>
                      </div>

                      <div className="flex gap-2 w-full md:w-auto">
                        <button 
                          onClick={() => setAddProjectOpen(!addProjectOpen)}
                          className="px-4 py-2 bg-[#FF5A36] hover:bg-[#eb4c29] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                        >
                          <Folder className="h-4 w-4" /> Инициировать проект
                        </button>
                      </div>
                    </div>

                    {/* Pop-up form inline drawer for adding project */}
                    <AnimatePresence>
                      {addProjectOpen && (
                        <motion.form 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          onSubmit={(e: React.FormEvent) => {
                            e.preventDefault();
                            if (!newProjTitle || !newProjLeader || !newProjBudget) return;
                            const newProj: ProjectItem = {
                              id: generateSafeId("proj"),
                              title: newProjTitle,
                              leader: newProjLeader,
                              budget: newProjBudget,
                              status: newProjStatus,
                              progress: newProjProgress,
                              desc: newProjDesc
                            };
                            setProjects([newProj, ...projects]);
                            addLog(`Инициирован проект консорциума: ${newProjTitle}`, "docs");
                            setNewProjTitle("");
                            setNewProjLeader("");
                            setNewProjBudget("");
                            setNewProjDesc("");
                            setNewProjProgress(10);
                            setAddProjectOpen(false);
                            alert("Интеграционный проект успешно инициирован во внутреннем контуре Литературный дом!");
                          }}
                          className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4 overflow-hidden"
                        >
                          <h4 className="text-xs font-black tracking-wider text-[#FF5A36] uppercase">Форма инициации интеграционного проекта</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">НАЗВАНИЕ ИНИЦИАТИВЫ</label>
                              <input 
                                type="text" 
                                placeholder="Облачное хранилище документов..." 
                                value={newProjTitle}
                                onChange={(e) => setNewProjTitle(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">РУКОВОДИТЕЛЬ ПРОЕКТА (LDR)</label>
                              <input 
                                type="text" 
                                placeholder="Иванов И." 
                                value={newProjLeader}
                                onChange={(e) => setNewProjLeader(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">БЮДЖЕТ ПРОЕКТА</label>
                              <input 
                                type="text" 
                                placeholder="Например: 2 500 000 ₽" 
                                value={newProjBudget}
                                onChange={(e) => setNewProjBudget(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1 font-bold font-bold">НАЧАЛЬНЫЙ СТАТУС</label>
                              <select 
                                value={newProjStatus}
                                onChange={(e) => setNewProjStatus(e.target.value as any)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none"
                              >
                                <option value="Тендер">Тендер</option>
                                <option value="Разработка">Разработка</option>
                                <option value="MVP">MVP</option>
                                <option value="Релиз">Релиз</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">ТЕКУЩИЙ ПРОГРЕСС ({newProjProgress}%)</label>
                            <input 
                              type="range" 
                              min="0" 
                              max="100" 
                              value={newProjProgress}
                              onChange={(e) => setNewProjProgress(parseInt(e.target.value))}
                              className="w-full accent-[#FF5A36] h-1.5 bg-slate-100 rounded-lg cursor-pointer"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">ОПИСАНИЕ И АРХИТЕКТУРНЫЕ ЦЕЛИ</label>
                            <textarea 
                              placeholder="Опишите масштаб задач, конечный регламент и задействованные подразделения..." 
                              value={newProjDesc}
                              onChange={(e) => setNewProjDesc(e.target.value)}
                              rows={3}
                              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10 resize-none"
                              required
                            />
                          </div>

                          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                            <button 
                              type="button" 
                              onClick={() => setAddProjectOpen(false)}
                              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-600 transition-colors"
                            >
                              Отмена
                            </button>
                            <button 
                              type="submit" 
                              className="px-4 py-1.5 bg-[#FF5A36] text-white rounded-xl text-xs font-bold hover:bg-[#eb4c29] transition-colors"
                            >
                              Инициировать
                            </button>
                          </div>
                        </motion.form>
                      )}
                    </AnimatePresence>

                    {/* Bento Grid layout of projects */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {projects.map((proj, idx) => {
                        let statusColor = "bg-rose-50 text-rose-600 border-rose-100";
                        if (proj.status === "Разработка") statusColor = "bg-orange-50 text-orange-600 border-orange-100";
                        if (proj.status === "MVP") statusColor = "bg-indigo-50 text-indigo-600 border-indigo-100";
                        if (proj.status === "Релиз") statusColor = "bg-emerald-50 text-emerald-600 border-emerald-100";

                        return (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            key={proj.id}
                            className="bg-white border border-slate-200/80 rounded-2xl p-5 hover:border-[#FF5A36]/40 hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                          >
                            <div className="space-y-4">
                              <div className="flex justify-between items-center">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${statusColor}`}>
                                  {proj.status}
                                </span>
                                <span className="font-mono text-[10px] text-[#FF5A36] font-bold">#PR-{1000 + idx}</span>
                              </div>

                              <div className="space-y-1">
                                <h4 className="text-xs font-black text-slate-800 leading-tight">
                                  {proj.title}
                                </h4>
                                <p className="text-[11px] text-slate-500 leading-relaxed">
                                  {proj.desc}
                                </p>
                              </div>

                              {/* Progress bar info layout */}
                              <div className="space-y-1.5 pt-2">
                                <div className="flex justify-between text-[10px] font-bold">
                                  <span className="text-slate-400 uppercase tracking-wide">Прогресс выполнения:</span>
                                  <span className="text-[#FF5A36]">{proj.progress}%</span>
                                </div>
                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                  <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${proj.progress}%` }}
                                    transition={{ duration: 0.8, ease: "easeOut" }}
                                    className="bg-gradient-to-r from-orange-500 to-[#FF5A36] h-full rounded-full"
                                  />
                                </div>
                              </div>

                              {/* Info details table */}
                              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-[11px] space-y-1.5">
                                <div className="flex justify-between">
                                  <span className="text-slate-400">Лидер проекта:</span>
                                  <span className="font-bold text-slate-700">{proj.leader}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-400">Сметный бюджет:</span>
                                  <span className="font-bold text-[#FF5A36]">{proj.budget}</span>
                                </div>
                              </div>
                            </div>

                            <div className="pt-4 mt-4 border-t border-slate-100 flex justify-between items-center">
                              <button
                                onClick={() => {
                                  const nextProgress = Math.min(100, proj.progress + 10);
                                  const nextStatus = nextProgress === 100 ? "Релиз" : proj.status;
                                  setProjects(projects.map(p => p.id === proj.id ? { ...p, progress: nextProgress, status: nextStatus } : p));
                                  addLog(`Обновлен прогресс проекта "${proj.title}" до ${nextProgress}%`, "docs");
                                }}
                                className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                              >
                                +10% Прогресс
                              </button>
                              
                              <button
                                onClick={() => {
                                  setProjects(projects.filter(item => item.id !== proj.id));
                                  addLog(`Закрыт проект "${proj.title}"`, "docs");
                                }}
                                className="p-1 hover:bg-rose-50 text-slate-300 hover:text-rose-500 rounded transition-colors"
                                title="Закрыть проект"
                              >
                                <Trash className="h-4 w-4" />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ----------------- SUB-VIEW: EDUCATION (ОБУЧЕНИЕ) ----------------- */}
                {currentTab === "education" && (
                  <div className="space-y-6">
                    {/* Header */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-800">Образовательный хаб и Сертификация Литературный дом</h3>
                        <p className="text-xs text-slate-400">Программы подготовки сертифицированных интеграторов, ИИ-архитекторов и ИТ-специалистов</p>
                      </div>

                      <div className="flex gap-2 w-full md:w-auto">
                        <button 
                          onClick={() => setAddCourseOpen(!addCourseOpen)}
                          className="px-4 py-2 bg-[#FF5A36] hover:bg-[#eb4c29] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                        >
                          <GraduationCap className="h-4 w-4" /> Добавить курс
                        </button>
                      </div>
                    </div>

                    {/* Form for adding a custom course */}
                    <AnimatePresence>
                      {addCourseOpen && (
                        <motion.form 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          onSubmit={(e: React.FormEvent) => {
                            e.preventDefault();
                            if (!newCourseTitle || !newCourseDuration || !newCourseLecturer || !newCourseDesc) return;
                            const newCourse: CourseItem = {
                              id: generateSafeId("course"),
                              title: newCourseTitle,
                              duration: newCourseDuration,
                              lecturer: newCourseLecturer,
                              enrolled: false,
                              progress: 0,
                              desc: newCourseDesc
                            };
                            setCourses([newCourse, ...courses]);
                            addLog(`Добавлен новый учебный курс: ${newCourseTitle}`, "users");
                            setNewCourseTitle("");
                            setNewCourseDuration("");
                            setNewCourseLecturer("");
                            setNewCourseDesc("");
                            setAddCourseOpen(false);
                            alert("Новый обучающий курс успешно опубликован на портале!");
                          }}
                          className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4 overflow-hidden"
                        >
                          <h4 className="text-xs font-black tracking-wider text-[#FF5A36] uppercase">Форма публикации курса</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">НАЗВАНИЕ КУРСА</label>
                              <input 
                                type="text" 
                                placeholder="Например: Промпт-инжиниринг в CRM..." 
                                value={newCourseTitle}
                                onChange={(e) => setNewCourseTitle(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">ДЛИТЕЛЬНОСТЬ</label>
                              <input 
                                type="text" 
                                placeholder="Например: 16 часов, 3 недели" 
                                value={newCourseDuration}
                                onChange={(e) => setNewCourseDuration(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">ЛЕКТОР / ЭКСПЕРТ</label>
                              <input 
                                type="text" 
                                placeholder="Например: Иванов И. И." 
                                value={newCourseLecturer}
                                onChange={(e) => setNewCourseLecturer(e.target.value)}
                                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10"
                                required
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-[10px] font-black tracking-wider text-slate-400 block mb-1">ОПИСАНИЕ КУРСА И ПРОГРАММЫ</label>
                            <textarea 
                              placeholder="Опишите стек, задействованные инструменты, структуру модулей и получаемые навыки..." 
                              value={newCourseDesc}
                              onChange={(e) => setNewCourseDesc(e.target.value)}
                              rows={3}
                              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10 resize-none"
                              required
                            />
                          </div>

                          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                            <button 
                              type="button" 
                              onClick={() => setAddCourseOpen(false)}
                              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-600 transition-colors"
                            >
                              Отмена
                            </button>
                            <button 
                              type="submit" 
                              className="px-4 py-1.5 bg-[#FF5A36] text-white rounded-xl text-xs font-bold hover:bg-[#eb4c29] transition-colors"
                            >
                              Опубликовать курс
                            </button>
                          </div>
                        </motion.form>
                      )}
                    </AnimatePresence>

                    {/* Courses Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {courses.map((course, idx) => {
                        let statusText = "Доступен для регистрации";
                        let statusColor = "bg-slate-100 text-slate-600 border-slate-200";
                        if (course.enrolled) {
                          if (course.progress === 100) {
                            statusText = "Завершен";
                            statusColor = "bg-emerald-50 text-emerald-600 border-emerald-100";
                          } else {
                            statusText = "В процессе обучения";
                            statusColor = "bg-orange-50 text-orange-600 border-orange-100";
                          }
                        }

                        return (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            key={course.id}
                            className="bg-white border border-slate-200/80 rounded-2xl p-5 hover:border-[#FF5A36]/40 hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                          >
                            <div className="space-y-4">
                              <div className="flex justify-between items-center">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${statusColor}`}>
                                  {statusText}
                                </span>
                                <span className="font-mono text-[10px] text-slate-400 font-bold">{course.duration}</span>
                              </div>

                              <div className="space-y-1">
                                <h4 className="text-xs font-black text-slate-800 leading-tight">
                                  {course.title}
                                </h4>
                                <p className="text-[11px] text-slate-500 leading-relaxed">
                                  {course.desc}
                                </p>
                              </div>

                              {/* Progress bar info layout (only if enrolled) */}
                              {course.enrolled && (
                                <div className="space-y-1.5 pt-2">
                                  <div className="flex justify-between text-[10px] font-bold">
                                    <span className="text-slate-400 uppercase tracking-wide">Пройдено материала:</span>
                                    <span className="text-[#FF5A36]">{course.progress}%</span>
                                  </div>
                                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                    <motion.div 
                                      initial={{ width: 0 }}
                                      animate={{ width: `${course.progress}%` }}
                                      transition={{ duration: 0.8, ease: "easeOut" }}
                                      className="bg-gradient-to-r from-orange-500 to-[#FF5A36] h-full rounded-full"
                                    />
                                  </div>
                                </div>
                              )}

                              {/* Info details table */}
                              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-[11px] space-y-1.5">
                                <div className="flex justify-between">
                                  <span className="text-slate-400">Преподаватель:</span>
                                  <span className="font-bold text-slate-700">{course.lecturer}</span>
                                </div>
                              </div>
                            </div>

                            <div className="pt-4 mt-4 border-t border-slate-100 flex justify-between items-center gap-2">
                              {!course.enrolled ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCourses(courses.map(c => c.id === course.id ? { ...c, enrolled: true, progress: 10 } : c));
                                    addLog(`Записался на курс "${course.title}"`, "users");
                                    alert(`Вы успешно записаны на курс "${course.title}". Первые лекции уже доступны во вкладке обучения!`);
                                  }}
                                  className="px-4 py-1.5 bg-[#FF5A36] hover:bg-[#eb4c29] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                                >
                                  Начать обучение
                                </button>
                              ) : (
                                <div className="flex gap-2">
                                  {course.progress < 100 ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const nextProgress = Math.min(100, course.progress + 15);
                                        setCourses(courses.map(c => c.id === course.id ? { ...c, progress: nextProgress } : c));
                                        if (nextProgress === 100) {
                                          addLog(`Успешно завершил обучение по курсу "${course.title}"`, "users");
                                          alert(`Поздравляем! Вы завершили курс "${course.title}" на 100%. Вы можете скачать официальный цифровой сертификат!`);
                                        } else {
                                          addLog(`Изучил модуль курса "${course.title}" (новый прогресс: ${nextProgress}%)`, "users");
                                        }
                                      }}
                                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                                    >
                                      Изучать модуль (+15%)
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        alert(`Ваш блокчейн-сертификат по курсу "${course.title}" успешно сгенерирован и сохранен в реестре Литературный дом!\nID сертификата: cert-${Math.floor(Math.random() * 900000 + 100000)}`);
                                        addLog(`Выгружен сертификат по курсу "${course.title}"`, "users");
                                      }}
                                      className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                                    >
                                      Выгрузить сертификат
                                    </button>
                                  )}
                                </div>
                              )}
                              
                              <button
                                type="button"
                                onClick={() => {
                                  setCourses(courses.filter(item => item.id !== course.id));
                                  addLog(`Снят с публикации курс "${course.title}"`, "users");
                                }}
                                className="p-1.5 hover:bg-rose-50 text-slate-300 hover:text-rose-500 rounded transition-colors"
                                title="Удалить курс"
                              >
                                <Trash className="h-4 w-4" />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ----------------- SUB-VIEW: CRM PIPELINE AND DEALS ----------------- */}
                {currentTab === "crm" && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-800">Интеграция CRM Литературный дом</h3>
                        <p className="text-xs text-slate-400">Общая капитализация воронок продаж: <strong className="text-slate-700">{(crmDeals.reduce((x, y) => x + y.value, 0) / 1000000).toFixed(2)} млн ₽</strong></p>
                      </div>

                      <button 
                        onClick={() => setAddDealOpen(true)}
                        className="px-3 py-1.5 bg-[#FF5A36] hover:bg-[#e44c2a] text-white text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" /> Новая сделка
                      </button>
                    </div>

                    {/* Add Deal drawer form */}
                    <AnimatePresence>
                      {addDealOpen && (
                        <motion.form 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          onSubmit={handleAddDeal}
                          className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3"
                        >
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-[10px] font-bold text-slate-400">НАЗВАНИЕ СДЕЛКИ</label>
                              <input 
                                type="text" 
                                placeholder="Внедрение AI-агентов" 
                                value={newDealName}
                                onChange={(e) => setNewDealName(e.target.value)}
                                className="w-full p-2 bg-white border border-slate-200 rounded text-xs outline-none"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-400">ИМЯ НАИМЕНОВАНИЕ КЛИЕНТА</label>
                              <input 
                                type="text" 
                                placeholder="АО ГроссБанк" 
                                value={newDealClient}
                                onChange={(e) => setNewDealClient(e.target.value)}
                                className="w-full p-2 bg-white border border-slate-200 rounded text-xs outline-none"
                                required
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-[10px] font-bold text-slate-400">СТОИМОСТЬ КОНТРАКТА (РУБ)</label>
                              <input 
                                type="number" 
                                placeholder="450000" 
                                value={newDealValue}
                                onChange={(e) => setNewDealValue(e.target.value)}
                                className="w-full p-2 bg-white border border-slate-200 rounded text-xs outline-none"
                                required
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-400">СТАДИЯ ИНТЕГРАЦИИ</label>
                              <select 
                                value={newDealStage} 
                                onChange={(e) => setNewDealStage(e.target.value as any)}
                                className="w-full p-2 bg-white border border-slate-200 rounded text-xs outline-none"
                              >
                                <option value="lead">Новый Лид</option>
                                <option value="negotiation">Переговоры</option>
                                <option value="contract">Согласование</option>
                                <option value="closed">Сделка закрыта</option>
                              </select>
                            </div>
                          </div>

                          <div className="flex justify-end gap-2 pt-1 border-t border-slate-100">
                            <button type="button" onClick={() => setAddDealOpen(false)} className="px-3 py-1.5 bg-white border border-slate-200 text-slate-500 rounded text-xs">Отмена</button>
                            <button type="submit" className="px-3 py-1.5 bg-[#FF5A36] text-white rounded text-xs font-bold">Добавить</button>
                          </div>
                        </motion.form>
                      )}
                    </AnimatePresence>

                    {/* Deal Board Columns */}
                    <div className="space-y-3.5">
                      {crmDeals.map(deal => (
                        <div key={deal.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="text-xs font-bold text-slate-800">{deal.name}</h4>
                              <p className="text-[10px] text-slate-400">Заказчик: {deal.client} | {deal.date}</p>
                            </div>

                            <strong className="text-sm font-extrabold text-[#FF5A36]">
                              {deal.value.toLocaleString()} ₽
                            </strong>
                          </div>

                          <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-[10px]">
                            <div className="flex items-center gap-1.5">
                              <span className="text-slate-400 font-bold">Стадия:</span>
                              <span className="px-2 py-0.5 bg-orange-100 text-[#FF5A36] rounded font-extrabold uppercase">
                                {deal.stage === "lead" ? "Лид" : deal.stage === "negotiation" ? "Переговоры" : deal.stage === "contract" ? "Договор" : "Закрыта"}
                              </span>
                            </div>

                            {/* Cycle stages buttons */}
                            <div className="flex gap-1">
                              {(["lead", "negotiation", "contract", "closed"] as const).map(st => (
                                <button
                                  key={st}
                                  onClick={() => moveDeal(deal.id, st)}
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                    deal.stage === st 
                                      ? "bg-[#FF5A36] text-white" 
                                      : "bg-slate-200 hover:bg-slate-300 text-slate-600"
                                  }`}
                                >
                                  {st === "lead" ? "Л" : st === "negotiation" ? "П" : st === "contract" ? "Д" : "З"}
                                </button>
                              ))}
                              
                              <button 
                                onClick={() => deleteDeal(deal.id)}
                                className="p-0.5 px-1.5 text-rose-500 hover:bg-rose-50 rounded ml-1"
                              >
                                <Trash className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ----------------- SUB-VIEW: MARKETPLACE PLUGINS ----------------- */}
                {currentTab === "marketplace" && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-800">Магазин плагинов Литературный дом</h3>
                      <p className="text-xs text-slate-400">Расширяйте возможности вашей воронки сбыта ИИ-агентами</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {marketplaceItems.map(item => (
                        <div key={item.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-between space-y-3">
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-start">
                              <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 text-[9px] font-black uppercase tracking-wide rounded">
                                {item.category}
                              </span>
                              <span className="text-xs text-amber-600 font-extrabold">★ {item.rating}</span>
                            </div>
                            <h4 className="text-xs font-bold text-slate-800 leading-tight">{item.name}</h4>
                            <p className="text-[10px] text-slate-400 leading-relaxed">{item.desc}</p>
                          </div>

                          <div className="flex justify-between items-center pt-2.5 border-t border-slate-100 text-[10px] font-extrabold">
                            <span className="text-[#FF5A36]">{item.price}</span>
                            
                            <button
                              onClick={() => toggleInstallPlugin(item.id)}
                              className={`px-3 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer transition-colors ${
                                item.installed 
                                  ? "bg-slate-200 hover:bg-slate-300 text-slate-600" 
                                  : "bg-[#FF5A36] hover:bg-[#eb4c29] text-white"
                              }`}
                            >
                              {item.installed ? "Деинсталлировать" : "Установить"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ----------------- SUB-VIEW: MESSENGER (AI CHAT) ----------------- */}
                {currentTab === "messenger" && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-800">Интеллектуальные ИИ-Агенты</h3>
                        <p className="text-xs text-slate-400">Выберите роль или настройте персональные сценарии</p>
                      </div>

                      {/* Select persona */}
                      <select 
                        value={selectedAgentPersona} 
                        onChange={(e) => {
                          setSelectedAgentPersona(e.target.value);
                          addLog(`Личность ассистента изменена на: ${e.target.value}`, "ai");
                        }}
                        className="p-1 px-2.5 bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg"
                      >
                        <option value="Аналитик">ИИ: Аналитик показателей</option>
                        <option value="Менеджер CRM">ИИ: Контроллер CRM</option>
                        <option value="Копирайтер">ИИ: Генератор постов</option>
                        <option value="Разработчик">ИИ: Архитектор Литературный дом</option>
                      </select>
                    </div>

                    {/* Chat messaging display area */}
                    <div className="h-64 overflow-y-auto p-3.5 bg-slate-50/50 rounded-xl border border-slate-100 space-y-3 scrollbar-thin">
                      {chatMessages.map(msg => (
                        <div 
                          key={msg.id} 
                          className={`flex flex-col max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${
                            msg.sender === "user" 
                              ? "bg-[#FF5A36] text-white self-end ml-auto rounded-tr-none" 
                              : "bg-white text-slate-700 self-start mr-auto rounded-tl-none border border-slate-200"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-4 font-black text-[9px] mb-1 opacity-75">
                            <span>{msg.sender === "user" ? "Вы (Администратор)" : `ИИ-Агент: ${selectedAgentPersona}`}</span>
                            <span>{msg.timestamp}</span>
                          </div>
                          <p className="whitespace-pre-wrap font-medium">{msg.text}</p>
                        </div>
                      ))}
                      {chatLoading && (
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 italic">
                          <Loader2 className="h-4.5 w-4.5 animate-spin text-[#FF5A36]" />
                          <span>Анализатор Литературный дом формулирует тезисы... (+5 Coins начисляются)</span>
                        </div>
                      )}
                    </div>

                    {/* Form prompt submission text area */}
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Спросите ИИ о динамике или CRM сделках..." 
                        value={userPrompt}
                        onChange={(e) => setUserPrompt(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSendChatMessage()}
                        className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10 placeholder:text-slate-400 text-slate-700 font-medium"
                      />
                      <button
                        onClick={handleSendChatMessage}
                        disabled={chatLoading || !userPrompt.trim()}
                        className="px-4 py-2 bg-[#FF5A36] hover:bg-[#ff4c24] disabled:opacity-50 text-white text-xs font-black rounded-xl transition-colors shrink-0 cursor-pointer"
                      >
                        Запросить
                      </button>
                    </div>
                  </div>
                )}

                {/* ----------------- SUB-VIEW: DOCUMENTS FLOW ----------------- */}
                {currentTab === "documents" && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-800">Документооборот Литературный дом</h3>
                      <p className="text-xs text-slate-400">Официальные документы, договора и регламенты интеграции</p>
                    </div>

                    <div className="space-y-3">
                      {docs.map(doc => (
                        <div key={doc.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-4">
                          <div className="flex items-center gap-2.5">
                            <FolderOpen className="h-6 w-6 text-indigo-500 shrink-0" />
                            <div>
                              <h4 className="text-xs font-bold text-slate-800 truncate max-w-[200px] md:max-w-xs">{doc.title}</h4>
                              <p className="text-[10px] text-slate-400 mt-0.5">Тип: {doc.type} | {doc.date} | Отправил: {doc.author}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {doc.status === "signed" ? (
                              <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[9px] font-black uppercase tracking-wide inline-flex items-center gap-1">
                                <Check className="h-3 w-3" /> ПОДПИСАН
                              </span>
                            ) : (
                              <button
                                onClick={() => signDoc(doc.id)}
                                className="px-3 py-1 bg-[#FF5A36] hover:bg-[#ee4e2c] text-white text-[10px] font-bold rounded-lg cursor-pointer"
                              >
                                Подписать
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ----------------- SUB-VIEW: CALENDAR AND EVENTS ----------------- */}
                {currentTab === "calendar" && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-800">Календарь мероприятий Литературный дом</h3>
                        <p className="text-xs text-slate-400">Планируйте вебинары с инвесторами и аудит ИИ-интеграций</p>
                      </div>

                      <button 
                        onClick={() => setAddEventOpen(true)}
                        className="px-3 py-1.5 bg-[#FF5A36] text-white text-xs font-bold rounded-lg flex items-center gap-1"
                      >
                        <Plus className="h-4 w-4" /> Запланировать
                      </button>
                    </div>

                    {addEventOpen && (
                      <form onSubmit={handleAddCalendarEvent} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] font-bold text-slate-400">ТЕМА МЕРОПРИЯТИЯ</label>
                            <input 
                              type="text" 
                              placeholder="Квартальный совет" 
                              value={newEventTitle}
                              onChange={(e) => setNewEventTitle(e.target.value)}
                              className="w-full p-2 bg-white border border-slate-200 rounded text-xs outline-none"
                              required
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-400">ФОРМАТ</label>
                            <select 
                              value={newEventType} 
                              onChange={(e) => setNewEventType(e.target.value as any)}
                              className="w-full p-2 bg-white border border-slate-200 rounded text-xs outline-none"
                            >
                              <option value="meeting">Разговор (встреча)</option>
                              <option value="webinar">Вебинар</option>
                              <option value="audit">Официальный аудит</option>
                              <option value="release">Технический релиз</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] font-bold text-slate-400">ДАТА МЕРОПРИЯТИЯ</label>
                            <input 
                              type="date" 
                              value={newEventDate}
                              onChange={(e) => setNewEventDate(e.target.value)}
                              className="w-full p-2 bg-white border border-slate-200 rounded text-xs outline-none"
                              required
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-400">ВРЕМЯ НАЧАЛА</label>
                            <input 
                              type="time" 
                              value={newEventTime}
                              onChange={(e) => setNewEventTime(e.target.value)}
                              className="w-full p-2 bg-white border border-slate-200 rounded text-xs outline-none"
                              required
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => setAddEventOpen(false)} className="px-3 py-1 bg-white border border-slate-200 text-slate-500 rounded text-xs">Отмена</button>
                          <button type="submit" className="px-3 py-1 bg-[#FF5A36] text-white rounded text-xs font-bold">ОК</button>
                        </div>
                      </form>
                    )}

                    <div className="space-y-3">
                      {calendarEvents.map(ev => (
                        <div key={ev.id} className="p-3.5 bg-slate-50/50 rounded-xl border border-slate-200/60 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded bg-orange-50 text-[#FF5A36]">
                              <CalendarIcon className="h-5 w-5" />
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-slate-800">{ev.title}</h4>
                              <p className="text-[10px] text-slate-400 mt-0.5">Начало: {ev.date} в {ev.time} | Категория: {ev.type}</p>
                            </div>
                          </div>

                          <button 
                            onClick={() => {
                              updateEvents(calendarEvents.filter(curr => curr.id !== ev.id));
                              addLog(`Удалено мероприятие: ${ev.title}`);
                            }}
                            className="p-1.5 text-slate-300 hover:text-rose-500"
                          >
                            <Trash className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ----------------- SUB-VIEW: SUPPORT TICKETS ----------------- */}
                {currentTab === "support" && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-800">Служба Поддержки Литературный дом</h3>
                      <p className="text-xs text-slate-400">Отправьте тикет. ИИ мгновенно распределит его на свободного сотрудника</p>
                    </div>

                    <form onSubmit={handleAddSupportTicket} className="space-y-3">
                      <label className="text-[10px] font-bold text-slate-400 block mb-1 uppercase">ОПИСАНИЕ ОБНАРУЖЕННОЙ НЕИСПРАВНОСТИИ</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Не сохраняются сделки в CRM при повторном клике..." 
                          value={supportMessage}
                          onChange={(e) => setSupportMessage(e.target.value)}
                          className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#FF5A36]/10"
                          required
                        />
                        <button 
                          type="submit" 
                          className="px-4 py-2 bg-[#FF5A36] text-white text-xs font-bold rounded-xl whitespace-nowrap"
                        >
                          Регистрация
                        </button>
                      </div>
                    </form>

                    <div className="space-y-3 pt-4 border-t border-slate-100">
                      {supportTickets.map(ticket => (
                        <div key={ticket.id} className="p-3.5 bg-slate-50/50 rounded-xl border border-slate-200/60 flex items-center justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            <span className="text-[9px] font-black text-slate-400 block">ID ТИКЕТА: {ticket.id}</span>
                            <h4 className="text-xs font-bold text-slate-800 truncate mt-0.5">{ticket.title}</h4>
                            <p className="text-[10px] text-slate-400 mt-0.5">Создан: {ticket.created} | Автор: {ticket.user}</p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wide ${
                              ticket.priority === "high" 
                                ? "bg-rose-50 text-rose-700 border border-rose-100" 
                                : "bg-slate-100 text-slate-600"
                            }`}>
                              {ticket.priority} priority
                            </span>

                            <span className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wide ${
                              ticket.status === "open" 
                                ? "bg-amber-50 text-amber-700 border border-amber-100" 
                                : ticket.status === "closed"
                                  ? "bg-slate-100 text-slate-400"
                                  : "bg-blue-50 text-blue-700"
                            }`}>
                              {ticket.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ----------------- SUB-VIEW: SETTINGS ----------------- */}
                {currentTab === "settings" && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-800">Настройки Администратора</h3>
                      <p className="text-xs text-slate-400">Актуализируйте информацию об учетной записи под кошелек Литературный дом</p>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 block uppercase">ФИО РУКОВОДИТЕЛЯ</label>
                        <input 
                          type="text" 
                          value={profileName} 
                          onChange={(e) => setProfileName(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 block uppercase">ЭЛЕКТРОННЫЙ АДРЕС</label>
                        <input 
                          type="email" 
                          value={profileEmail} 
                          onChange={(e) => setProfileEmail(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 block uppercase">КРАТКОЕ ОПИСАНИЕ О СЕБЕ</label>
                        <textarea 
                          rows={3}
                          value={profileBio} 
                          onChange={(e) => setProfileBio(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none resize-none"
                        />
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex justify-end">
                        <button 
                          onClick={() => {
                            addLog("Параметры профиля сохранены принудительно");
                            alert("Изменения вошли в силу и синхронизированы!");
                          }}
                          className="px-5 py-2 bg-[#FF5A36] text-white text-xs font-black rounded-xl cursor-pointer"
                        >
                          Сохранить изменения
                        </button>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* ------------ RIGHT COLUMN: FOLLOWINGS, CRM DEALS, CALENDAR ------------ */}
              <div className="lg:col-span-3 space-y-6">
                
                {/* Visual following avatar grid as seen on reference image (Left panel) */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xs font-black tracking-wider text-slate-400 uppercase">ПОДПИСКИ СЕРГЕЯ ({users.length})</h3>
                    <span className="text-[10px] text-slate-400 font-bold hover:underline cursor-pointer">Все</span>
                  </div>
                  
                  {/* Grid layout */}
                  <div className="grid grid-cols-4 gap-2.5">
                    {users.map((follower, index) => (
                      <div 
                        key={follower.id} 
                        className="relative group cursor-pointer"
                        title={`${follower.name} (${follower.role})`}
                        onClick={() => {
                          setSearchQuery(follower.name);
                          setCurrentTab("members");
                        }}
                      >
                        <div className="w-[42px] h-[42px] rounded-full ring-2 ring-slate-100 hover:ring-[#FF5A36] transition-all bg-gradient-to-tr from-orange-100 to-indigo-100 flex items-center justify-center text-xs font-bold text-slate-700">
                          {follower.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        {follower.isOnline && (
                          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Left CRM short summary card */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <h4 className="text-xs font-black tracking-wider text-slate-400 uppercase">АКТИВ СДЕЛОК CRM</h4>
                  <div className="space-y-2">
                    {crmDeals.slice(0, 3).map(deal => (
                      <div key={deal.id} className="text-xs p-2 hover:bg-slate-50 rounded-lg transition-colors border border-slate-100">
                        <p className="font-bold text-slate-800 truncate">{deal.name}</p>
                        <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1">
                          <span>{deal.client}</span>
                          <span className="font-extrabold text-[#FF5A36]">{(deal.value / 1000).toFixed(0)}k ₽</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button 
                    onClick={() => setCurrentTab("crm")}
                    className="w-full text-center py-2 text-[11px] font-bold text-slate-500 hover:text-[#FF5A36] transition-colors"
                  >
                    Посмотреть воронку сбыта
                  </button>
                </div>

                {/* Calendar notifications summary short card */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <h4 className="text-xs font-black tracking-wider text-slate-400 uppercase mb-3">БЛИЖАЙШИЕ МЕРОПРИЯТИЯ</h4>
                  <div className="space-y-3">
                    {calendarEvents.slice(0, 3).map((ev) => (
                      <div key={ev.id} className="flex gap-2.5 text-xs">
                        <div className="w-10 text-center shrink-0">
                          <p className="font-black text-[#FF5A36] leading-none mb-0.5">{ev.time}</p>
                          <p className="text-[10px] text-slate-400 font-bold">{ev.date.substring(5)}</p>
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 leading-tight">{ev.title}</p>
                          <span className="inline-block text-[9px] text-[#FF5A36] bg-orange-50 px-1 py-0.2 rounded mt-0.5">
                            {ev.type}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
