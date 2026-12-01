import { FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  FileClock,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
} from "lucide-react";
import "./workspace.css";
import { EstimateBuilder } from "./EstimateBuilder";

type AnyRecord = Record<string, any>;
const base = "/api/internal";
let csrfToken = "";
async function api(path: string, options: RequestInit = {}) {
  if (!csrfToken) {
    const r = await fetch(`${base}/auth/csrf/`, { credentials: "include" });
    csrfToken = (await r.json()).csrfToken;
  }
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type"))
    headers.set("Content-Type", "application/json");
  headers.set("X-CSRFToken", csrfToken);
  const r = await fetch(`${base}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });
  if (r.status === 204) return null;
  const data = await r.json().catch(() => ({ detail: "Ошибка сервера" }));
  if (!r.ok)
    throw Object.assign(new Error(data.detail || "Ошибка запроса"), {
      status: r.status,
      data,
    });
  return data;
}
const statusNames: AnyRecord = {
  new: "Новый",
  estimation: "Расчёт",
  agreement: "Согласование",
  in_production: "В производстве",
  ready: "Готов",
  installation: "Монтаж",
  completed: "Завершён",
  cancelled: "Отменён",
  in_progress: "В работе",
  closed: "Закрыта",
};
const nav = [
  ["Обзор", "/workspace/", LayoutDashboard],
  ["Заявки", "/workspace/inquiries", ClipboardList],
  ["Клиенты", "/workspace/clients", Users],
  ["Объекты", "/workspace/objects", Building2],
  ["Заказы", "/workspace/orders", BriefcaseBusiness],
] as const;

function Login({ onLogin }: { onLogin: (u: AnyRecord) => void }) {
  const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      onLogin(
        await api("/auth/login/", {
          method: "POST",
          body: JSON.stringify({
            username: f.get("username"),
            password: f.get("password"),
          }),
        }),
      );
    } catch (err: any) {
      setError(err.message);
    }
  }
  return (
    <div className="ws-login">
      <form onSubmit={submit}>
        <img src="/brand/kudline-logo-horizontal-light.webp" />
        <p>Рабочее место сотрудника</p>
        <label>
          Логин
          <input name="username" required autoFocus />
        </label>
        <label>
          Пароль
          <input name="password" type="password" required />
        </label>
        {error && <div className="ws-error">{error}</div>}
        <button>Войти</button>
      </form>
    </div>
  );
}
function Shell({
  user,
  children,
  onLogout,
}: {
  user: AnyRecord;
  children: React.ReactNode;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  return (
    <div className="ws">
      <aside className={open ? "open" : ""}>
        <div className="ws-brand">
          <img src="/brand/kudline-logo-horizontal-light.webp" />
          <button onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        <nav>
          {nav.map(([label, to, Icon]) => (
            <Link
              className={
                loc.pathname === to ||
                (to != "/workspace/" && loc.pathname.startsWith(to))
                  ? "active"
                  : ""
              }
              to={to}
              onClick={() => setOpen(false)}
              key={to}
            >
              <Icon />
              {label}
            </Link>
          ))}
          <div className="ws-future">
            <span>Планируется</span>Сотрудники
            <br />
            Производство
            <br />
            Финансы
            <br />
            Документы
          </div>
        </nav>
        <button className="ws-logout" onClick={onLogout}>
          <LogOut />
          Выйти
        </button>
      </aside>
      <div className="ws-main">
        <header>
          <button onClick={() => setOpen(true)}>
            <Menu />
          </button>
          <div>
            <strong>{user.name}</strong>
            <small>{user.username}</small>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
function useData(path: string) {
  const [data, setData] = useState<any>(null),
    [error, setError] = useState("");
  const load = () =>
    api(path)
      .then(setData)
      .catch((e) => setError(e.message));
  useEffect(() => {
    void load();
  }, [path]);
  return { data, error, load };
}
function Empty({ children }: { children: string }) {
  return <div className="ws-empty">{children}</div>;
}
function Dashboard() {
  const { data, error } = useData("/dashboard/");
  if (error) return <Empty>{error}</Empty>;
  if (!data) return <Empty>Загрузка…</Empty>;
  const cards = [
    ["Новые заявки", data.new_inquiries, "/workspace/inquiries?status=new"],
    [
      "Заявки в работе",
      data.in_progress_inquiries,
      "/workspace/inquiries?status=in_progress",
    ],
    ["Клиенты", data.clients, "/workspace/clients"],
    ["Активные заказы", data.active_orders, "/workspace/orders"],
  ];
  return (
    <Page title="Обзор" subtitle="Актуальное состояние работы">
      <div className="ws-metrics">
        {cards.map(([a, b, c]) => (
          <Link to={String(c)}>
            <small>{a}</small>
            <strong>{b}</strong>
          </Link>
        ))}
      </div>
      <div className="ws-columns">
        <Panel title="Последние заявки">
          {data.recent_inquiries.length ? (
            data.recent_inquiries.map((x: AnyRecord) => (
              <Link className="ws-row" to={`/workspace/inquiries/${x.id}`}>
                <span>
                  {x.organization || x.name}
                  <small>
                    {new Date(x.created_at).toLocaleDateString("ru")}
                  </small>
                </span>
                <Badge value={x.status} />
              </Link>
            ))
          ) : (
            <Empty>Новых заявок нет</Empty>
          )}
        </Panel>
        <Panel title="Последние заказы">
          {data.recent_orders.length ? (
            data.recent_orders.map((x: AnyRecord) => (
              <Link className="ws-row" to={`/workspace/orders/${x.id}`}>
                <span>
                  {x.number}
                  <small>{x.client_name}</small>
                </span>
                <Badge value={x.status} />
              </Link>
            ))
          ) : (
            <Empty>Заказов пока нет</Empty>
          )}
        </Panel>
      </div>
    </Page>
  );
}
function Page({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="ws-page">
      <div className="ws-title">
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {actions}
      </div>
      {children}
    </main>
  );
}
function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="ws-panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
function Badge({ value }: { value: string }) {
  return (
    <span className={`ws-badge s-${value}`}>{statusNames[value] || value}</span>
  );
}
function ListPage({
  kind,
}: {
  kind: "inquiries" | "clients" | "objects" | "orders";
}) {
  const loc = useLocation(),
    navg = useNavigate(),
    [search, setSearch] = useState("");
  const query =
    loc.search +
    (loc.search ? "&" : "?") +
    `search=${encodeURIComponent(search)}`;
  const { data, error, load } = useData(`/${kind}/${query}`);
  const titles = {
    inquiries: "Заявки",
    clients: "Клиенты",
    objects: "Объекты",
    orders: "Заказы",
  };
  const rows = data?.results || [];
  async function create() {
    if (kind === "clients") {
      const name = prompt("Наименование клиента");
      if (name)
        await api("/clients/", {
          method: "POST",
          body: JSON.stringify({ display_name: name, client_type: "legal" }),
        });
    } else if (kind === "objects") {
      const client = prompt("UUID клиента");
      const name = prompt("Название объекта");
      if (client && name)
        await api("/objects/", {
          method: "POST",
          body: JSON.stringify({ client, name }),
        });
    } else if (kind === "orders") {
      const client = prompt("UUID клиента");
      const title = prompt("Название заказа");
      if (client && title)
        await api("/orders/", {
          method: "POST",
          body: JSON.stringify({
            client,
            title,
            status: "new",
            currency: "RUB",
          }),
        });
    }
    load();
  }
  return (
    <Page
      title={titles[kind]}
      actions={
        kind !== "inquiries" && (
          <button className="ws-primary" onClick={create}>
            Создать
          </button>
        )
      }
    >
      <div className="ws-toolbar">
        <input
          placeholder="Поиск"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button onClick={load}>Найти</button>
        {kind === "inquiries" && (
          <select
            value={new URLSearchParams(loc.search).get("status") || ""}
            onChange={(e) =>
              navg(
                `/workspace/inquiries${e.target.value ? `?status=${e.target.value}` : ""}`,
              )
            }
          >
            <option value="">Все статусы</option>
            <option value="new">Новые</option>
            <option value="in_progress">В работе</option>
            <option value="closed">Закрытые</option>
          </select>
        )}
      </div>
      {error ? (
        <Empty>{error}</Empty>
      ) : !data ? (
        <Empty>Загрузка…</Empty>
      ) : rows.length ? (
        <div className="ws-table">
          {rows.map((x: AnyRecord) => (
            <Link to={`/workspace/${kind}/${x.id}`} className="ws-table-row">
              <span>
                <strong>
                  {x.display_name || x.number || x.organization || x.name}
                </strong>
                <small>
                  {x.client_name || x.phone || x.city || x.inn || "—"}
                </small>
              </span>
              <span>
                {x.status ? <Badge value={x.status} /> : x.client_type || ""}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <Empty>Записей не найдено</Empty>
      )}
    </Page>
  );
}
function Detail({ kind, id }: { kind: string; id: string }) {
  const { data, error, load } = useData(`/${kind}/${id}/`);
  const users = useData("/users/").data || [];
  if (error)
    return (
      <Page title="Ошибка">
        <Empty>{error}</Empty>
      </Page>
    );
  if (!data)
    return (
      <Page title="Загрузка">
        <Empty>Загрузка…</Empty>
      </Page>
    );
  async function patch(field: string, value: any) {
    await api(`/${kind}/${id}/`, {
      method: "PATCH",
      body: JSON.stringify({ [field]: value || null }),
    });
    load();
  }
  async function createClient() {
    await api(`/inquiries/${id}/create_client/`, {
      method: "POST",
      body: "{}",
    });
    load();
  }
  return (
    <Page
      title={data.display_name || data.number || data.organization || data.name}
      subtitle={kind === "clients" ? data.inn : data.client_name}
      actions={
        kind === "inquiries" &&
        !data.client && (
          <button className="ws-primary" onClick={createClient}>
            Создать клиента
          </button>
        )
      }
    >
      <div className="ws-detail">
        <Panel title="Основные сведения">
          <dl>
            {Object.entries(data)
              .filter(
                ([k, v]) =>
                  ![
                    "contacts",
                    "status_history",
                    "description",
                    "notes",
                    "internal_notes",
                  ].includes(k) && typeof v !== "object",
              )
              .slice(0, 18)
              .map(([k, v]) => (
                <>
                  <dt>{k}</dt>
                  <dd>{String(v ?? "—")}</dd>
                </>
              ))}
          </dl>
          {data.status && (
            <label>
              Статус
              <select
                value={data.status}
                onChange={(e) => patch("status", e.target.value)}
              >
                {Object.entries(statusNames).map(([v, l]) => (
                  <option value={v}>{String(l)}</option>
                ))}
              </select>
            </label>
          )}
          {(kind === "orders" || kind === "inquiries") && (
            <label>
              Ответственный
              <select
                value={data.responsible || ""}
                onChange={(e) => patch("responsible", e.target.value)}
              >
                <option value="">Не назначен</option>
                {users.map((u: AnyRecord) => (
                  <option value={u.id}>{u.name}</option>
                ))}
              </select>
            </label>
          )}
        </Panel>
        <Panel title="Описание и заметки">
          <p>
            {data.description ||
              data.notes ||
              data.internal_notes ||
              "Нет дополнительной информации."}
          </p>
          {kind === "inquiries" && data.attachment && (
            <a
              className="ws-primary"
              href={`${base}/inquiries/${id}/attachment/`}
            >
              Скачать вложение
            </a>
          )}
        </Panel>
      </div>
      {data.contacts && (
        <Panel title="Контактные лица">
          {data.contacts.length ? (
            data.contacts.map((c: AnyRecord) => (
              <div className="ws-row">
                <span>
                  {c.full_name}
                  <small>
                    {c.position} · {c.phone}
                  </small>
                </span>
              </div>
            ))
          ) : (
            <Empty>Контактные лица не добавлены</Empty>
          )}
        </Panel>
      )}
      {data.status_history && (
        <Panel title="История статусов">
          {data.status_history.length ? (
            data.status_history.map((h: AnyRecord) => (
              <div className="ws-row">
                <span>
                  {statusNames[h.previous_status]} → {statusNames[h.new_status]}
                  <small>
                    {h.changed_by_name} ·{" "}
                    {new Date(h.created_at).toLocaleString("ru")}
                  </small>
                </span>
              </div>
            ))
          ) : (
            <Empty>Изменений статуса пока нет</Empty>
          )}
        </Panel>
      )}
      {kind === "orders" && <EstimateBuilder orderId={id} api={api} />}
    </Page>
  );
}
export function WorkspaceApp() {
  const loc = useLocation(),
    [user, setUser] = useState<AnyRecord | null>(null),
    [ready, setReady] = useState(false);
  useEffect(() => {
    api("/auth/me/")
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, []);
  if (!ready) return <div className="ws-loading">Загрузка…</div>;
  if (!user) return <Login onLogin={setUser} />;
  const rest = loc.pathname
    .replace(/^\/workspace\/?/, "")
    .split("/")
    .filter(Boolean);
  let content: React.ReactNode = <Dashboard />;
  if (
    rest[0] &&
    ["inquiries", "clients", "objects", "orders"].includes(rest[0])
  )
    content = rest[1] ? (
      <Detail kind={rest[0]} id={rest[1]} />
    ) : (
      <ListPage kind={rest[0] as any} />
    );
  return (
    <Shell
      user={user}
      onLogout={() =>
        api("/auth/logout/", { method: "POST" }).finally(() => setUser(null))
      }
    >
      {content}
    </Shell>
  );
}
