import { FormEvent, useEffect, useState } from "react";
import "./estimate.css";

type Data = Record<string, any>;
type Api = (path: string, options?: RequestInit) => Promise<any>;
const money = (value: any) => new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB" }).format(Number(value || 0));

export function EstimateBuilder({ orderId, api }: { orderId: string; api: Api }) {
  const [estimates, setEstimates] = useState<Data[]>([]), [error, setError] = useState(""), [aiText, setAiText] = useState(""), [aiItems, setAiItems] = useState<Data[]>([]);
  const current = estimates[0];
  async function load() { try { setEstimates(await api(`/estimates/?order=${orderId}`)); } catch (e: any) { setError(e.message); } }
  useEffect(() => { void load(); }, [orderId]);
  async function createVersion() { if (current) await api(`/estimates/${current.id}/clone/`, { method: "POST", body: "{}" }); else await api("/estimates/", { method: "POST", body: JSON.stringify({ order: orderId, title: "Смета", vat_rate: "20.00" }) }); await load(); }
  async function addItem(item: Data) { await api("/estimate-items/", { method: "POST", body: JSON.stringify({ ...item, estimate: current.id }) }); }
  async function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); await addItem(Object.fromEntries(new FormData(e.currentTarget))); e.currentTarget.reset(); await load(); }
  async function remove(id: string) { await api(`/estimate-items/${id}/`, { method: "DELETE" }); await load(); }
  async function suggest() { try { setError(""); setAiItems((await api("/ai/estimate-draft/", { method: "POST", body: JSON.stringify({ description: aiText }) })).items); } catch (e: any) { setError(e.message); } }
  async function acceptAi() { for (const item of aiItems) await addItem({ ...item, quantity: "1", cost_price: "0", sale_price: "0", discount_percent: "0" }); setAiItems([]); await load(); }
  return <section className="ws-estimator">
    <div className="ws-estimator-head"><div><span className="ws-kicker">Расчёт заказа</span><h2>Конструктор сметы</h2></div><button className="ws-primary" onClick={createVersion}>{current ? "Новая версия" : "Создать смету"}</button></div>
    {error && <div className="ws-estimate-error">{error}</div>}
    {!current ? <div className="ws-empty">Создайте первую смету для этого заказа.</div> : <>
      <p>Версия {current.version} · {current.status}</p>
      <form className="ws-estimate-form" onSubmit={submit}><input name="section" defaultValue="Основные работы" placeholder="Раздел"/><input name="name" placeholder="Работа или материал" required/><input name="unit" defaultValue="шт."/><input name="quantity" type="number" min="0" step="0.001" defaultValue="1"/><input name="cost_price" type="number" min="0" step="0.01" placeholder="Себестоимость"/><input name="sale_price" type="number" min="0" step="0.01" placeholder="Цена продажи"/><input name="discount_percent" type="number" min="0" max="100" step="0.01" defaultValue="0"/><button className="ws-primary">Добавить</button></form>
      <div className="ws-estimate-table">{current.items.map((item: Data) => <div key={item.id}><span><strong>{item.name}</strong><small>{item.section} · {item.quantity} {item.unit}</small></span><span>{money(item.cost_total)}</span><span>{money(item.sale_total)}</span><button onClick={() => remove(item.id)}>×</button></div>)}</div>
      <div className="ws-estimate-summary"><span>Себестоимость<strong>{money(current.cost_total)}</strong></span><span>Маржа<strong>{money(current.margin)}</strong></span><span>Без НДС<strong>{money(current.subtotal)}</strong></span><span>НДС<strong>{money(current.vat_amount)}</strong></span><span className="total">Итого<strong>{money(current.total)}</strong></span></div>
      <div className="ws-ai"><span className="ws-kicker">Необязательно</span><h3>ИИ-помощник Google Gemini</h3><p>Создаёт только черновой перечень. Не вводите персональные данные клиента.</p><textarea value={aiText} onChange={(e) => setAiText(e.target.value)} placeholder="Описание производственной задачи"/><button className="ws-primary" disabled={aiText.trim().length < 10} onClick={suggest}>Предложить позиции</button>{aiItems.map((item, index) => <div className="ws-ai-item" key={index}>{item.name}<small>{item.section} · {item.unit}</small></div>)}{aiItems.length > 0 && <button className="ws-primary" onClick={acceptAi}>Добавить черновик в смету</button>}</div>
    </>}
  </section>;
}
