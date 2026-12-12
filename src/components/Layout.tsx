import { BarChart3, BookOpenCheck, ClipboardCheck, LayoutDashboard, PenLine } from "lucide-react";
import type { View } from "../types";

const items: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Tổng quan", icon: LayoutDashboard },
  { id: "bank", label: "Ngân hàng câu hỏi", icon: BookOpenCheck },
  { id: "practice", label: "Ôn tập", icon: PenLine },
  { id: "exam", label: "Kiểm tra", icon: ClipboardCheck },
  { id: "stats", label: "Thống kê", icon: BarChart3 },
];

export function Layout({
  view,
  onNavigate,
  theme,
  onToggleTheme,
  children,
}: {
  view: View;
  onNavigate: (v: View) => void;
  theme: string;
  onToggleTheme: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">CN</div>
          <div>
            <div className="brand-title">Con người &amp; Môi trường</div>
            <div className="brand-sub">EN1003 · Ôn tập trắc nghiệm</div>
          </div>
        </div>
        <nav className="nav">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={view === item.id ? "active" : ""}
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          Dữ liệu được lưu trữ cục bộ trên trình duyệt.
          <br />
          <button type="button" className="btn small ghost" onClick={onToggleTheme} style={{ marginTop: 8 }}>
            {theme === "dark" ? "Chế độ sáng" : "Chế độ tối"}
          </button>
        </div>
      </aside>
      <main className="main">
        <div className="topbar">
          <div>
            <h1>{viewTitle(view)}</h1>
            <p>Nền tảng ôn tập từ ngân hàng câu hỏi gốc.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onToggleTheme} aria-label="Đổi chế độ giao diện">
            {theme === "dark" ? "☀" : "☾"}
          </button>
        </div>
        {children}
      </main>
    </div>
  );
}

function viewTitle(view: View) {
  switch (view) {
    case "dashboard":
      return "Tổng quan";
    case "bank":
      return "Ngân hàng câu hỏi";
    case "practice":
      return "Ôn tập";
    case "exam":
      return "Kiểm tra";
    case "stats":
      return "Thống kê học tập";
  }
}
