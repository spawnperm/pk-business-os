"use client";
import * as React from "react";
import {
  LayoutDashboard, LayoutGrid, Users, ShoppingBag, TrendingUp,
  Bot, FileText, Share2, Calendar, LifeBuoy,
  Settings, ChevronDown, ChevronRight, MessageSquare,
  Bell, User, Filter, Loader2, Star, Zap,
  Briefcase, Heart, Activity, Image, Edit,
  Folder, Shield, Inbox
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useIsMobile } from "@/hooks/use-mobile";

let seq = 0;
function genId(p: string) { seq++; return p + "_" + seq + "_" + (typeof window !== "undefined" ? String(Math.floor(seq + (window.performance?.now?.() || 0))) : String(seq)) }

function getTime() {
  const d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}

export default function AdminPage() {
  const isMobile = useIsMobile();
  const [tab, setTab] = React.useState<string>("dashboard");
  const [collapsed, setCollapsed] = React.useState<boolean>(false);
  const [showProfile, setShowProfile] = React.useState<boolean>(false);
  const [logs, setLogs] = React.useState<{ id: string; text: string; time: string }[]>([]);

  const addLog = (text: string) => setLogs(p => [{ id: genId("log"), text, time: getTime() }, ...p.slice(0, 10)]);

  const items = [
    { id: "dashboard", title: "Дашборд", icon: LayoutDashboard },
    { id: "members", title: "Читатели", icon: Users },
    { id: "inbox", title: "Инбокс агента", icon: Inbox },
    { id: "plugins", title: "Плагины", icon: Shield },
    { id: "news", title: "Новости", icon: Activity },
    { id: "messenger", title: "Мессенджер", icon: MessageSquare, ai: true },
    { id: "calendar", title: "Мероприятия", icon: Calendar },
    { id: "announce", title: "Объявления", icon: Star },
    { id: "vacancies", title: "Вакансии", icon: Briefcase },
    { id: "projects", title: "Проекты", icon: Folder },
    { id: "education", title: "Обучение", icon: Heart },
    { id: "crm", title: "Аналитика", icon: TrendingUp },
    { id: "market", title: "Маркетплейс", icon: ShoppingBag },
    { id: "docs", title: "Документы", icon: FileText },
    { id: "support", title: "Поддержка", icon: LifeBuoy },
    { id: "settings", title: "Настройки", icon: Settings },
  ];

  React.useEffect(() => { addLog("Панель управления загружена") }, []);

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-slate-800 flex flex-row font-sans antialiased overflow-hidden">
      {/* Sidebar */}
      <aside className={`bg-white border-r border-slate-200/80 shrink-0 flex flex-col transition-all duration-300 z-20 h-screen sticky top-0 ${collapsed ? "w-16" : "w-64"} ${isMobile ? "hidden" : "flex"}`}>
        <div className="h-[68px] flex items-center px-4 border-b border-slate-100 shrink-0">
          {!collapsed ? (
            <div className="flex items-center gap-2.5">
              <div className="w-[38px] h-[38px] bg-[#FF5A36] rounded-full flex items-center justify-center text-white font-black text-xl">Л</div>
              <div className="flex flex-col">
                <span className="font-bold text-sm text-[#1E293B]">Литературный дом</span>
                <span className="text-[10px] font-semibold text-slate-400">Панель управления</span>
              </div>
            </div>
          ) : (
            <div className="w-[38px] h-[38px] bg-[#FF5A36] rounded-full flex items-center justify-center text-white font-black text-xl mx-auto">Л</div>
          )}
        </div>

        <div className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto">
          {items.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button key={item.id} onClick={() => { setTab(item.id); addLog("Открыт раздел: " + item.title) }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer ${active ? "bg-[#FF5A36] text-white shadow-lg shadow-orange-500/15" : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"} ${collapsed ? "justify-center px-0" : ""}`}>
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {!collapsed && <span className="truncate">{item.title}</span>}
              </button>
            );
          })}
        </div>

        <div className="p-3 border-t border-slate-200/60 mt-auto shrink-0">
          <div onClick={() => setShowProfile(!showProfile)} className="flex items-center gap-3 p-2 rounded-xl cursor-pointer hover:bg-slate-50 transition-all">
            <div className="w-10 h-10 rounded-full bg-[#FF5A36] flex items-center justify-center text-white font-bold text-xs">AD</div>
            {!collapsed && <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">Администратор</p>
              <p className="text-[10px] text-slate-400 truncate">Управление сайтом</p>
            </div>}
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden">
        <header className="h-[68px] bg-white border-b border-slate-200/80 sticky top-0 z-40 px-4 md:px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setCollapsed(!collapsed)}
              className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-[#FF5A36] transition-all cursor-pointer">
              <LayoutGrid className="h-4.5 w-4.5" />
            </button>
            <h2 className="text-lg font-bold text-slate-800">{items.find(i => i.id === tab)?.title || "Панель управления"}</h2>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"><Bell className="h-4.5 w-4.5" /></button>
            <div className="w-8 h-8 rounded-full bg-[#FF5A36] flex items-center justify-center text-white font-bold text-xs">AD</div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {tab === "dashboard" && (
            <div>
              <h1 className="text-2xl font-bold mb-6">Дашборд</h1>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center"><Users className="h-6 w-6 text-[#FF5A36]" /></div>
                    <div><p className="text-2xl font-bold">3</p><p className="text-xs text-slate-500">Раздела админки</p></div>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center"><Inbox className="h-6 w-6 text-blue-500" /></div>
                    <div><p className="text-2xl font-bold">0</p><p className="text-xs text-slate-500">Ожидающих решений</p></div>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center"><Shield className="h-6 w-6 text-green-500" /></div>
                    <div><p className="text-2xl font-bold">2</p><p className="text-xs text-slate-500">Активных плагина</p></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "members" && (
            <div>
              <h1 className="text-2xl font-bold mb-6">Читатели</h1>
              <p className="text-slate-500">Управление участниками клуба. <a href="/admin/members" className="text-[#FF5A36] hover:underline">Перейти к полному списку →</a></p>
              <div className="mt-6 bg-white rounded-xl p-8 border border-slate-200 text-center text-slate-400">
                <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>Здесь будет отображаться список читателей</p>
              </div>
            </div>
          )}

          {tab === "inbox" && (
            <div>
              <h1 className="text-2xl font-bold mb-6">Инбокс агента</h1>
              <p className="text-slate-500">Предложения AI-агентов. <a href="/admin/inbox" className="text-[#FF5A36] hover:underline">Перейти →</a></p>
              <div className="mt-6 bg-white rounded-xl p-8 border border-slate-200 text-center text-slate-400">
                <Inbox className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>Нет ожидающих предложений</p>
              </div>
            </div>
          )}

          {tab === "plugins" && (
            <div>
              <h1 className="text-2xl font-bold mb-6">Плагины</h1>
              <p className="text-slate-500">Модули системы. <a href="/admin/plugins" className="text-[#FF5A36] hover:underline">Управление →</a></p>
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                  <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center mb-3"><Star className="h-5 w-5 text-amber-600" /></div>
                  <h3 className="font-semibold text-sm mb-1">Membership</h3>
                  <p className="text-xs text-slate-400">Книжная полка, подписки</p>
                </div>
                <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                  <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center mb-3"><Share2 className="h-5 w-5 text-purple-600" /></div>
                  <h3 className="font-semibold text-sm mb-1">Social</h3>
                  <p className="text-xs text-slate-400">Лента, рецензии</p>
                </div>
              </div>
            </div>
          )}

          {!["dashboard","members","inbox","plugins"].includes(tab) && (
            <div className="bg-white rounded-xl p-12 border border-slate-200 text-center">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                {React.createElement(items.find(i => i.id === tab)?.icon || LayoutDashboard, { className: "h-8 w-8 text-slate-400" })}
              </div>
              <h2 className="text-xl font-bold mb-2">{items.find(i => i.id === tab)?.title}</h2>
              <p className="text-slate-400 text-sm">Раздел находится в разработке</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
