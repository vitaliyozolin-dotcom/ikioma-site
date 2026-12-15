import { catalog, estimate, money, packageFor, pricedPackages, services, type Estimate } from "./vela-calculations";

export default function VelaPackages({ quote, choose }: { quote: Estimate; choose: (ids: string[], id: string) => void }) {
  const current = packageFor(quote);
  const assembly = ["foundation", "assembly"];
  return <div className="vp-choices">
    <div className="vp-grid" role="group" aria-label="Варианты расчёта">
      {pricedPackages.map((item, index) => {
        const active = item.id === current?.id && quote.version === catalog.version;
        return <button type="button" className="vp-choice" key={item.id} aria-pressed={active} onClick={() => choose(item.ids, item.id)}>
          <span className="vp-name">{item.title}<i aria-hidden="true">{active ? "✓" : "+"}</i></span>
          <strong>от {money(item.amount)}</strong>
          <span className="vp-delta">{index ? "+ " + money(item.amount - pricedPackages[index - 1].amount) + " к предыдущему" : "Базовая стоимость"}</span>
          <span className="vp-description">{item.text}</span>
        </button>;
      })}
    </div>
    <p className="vp-note">Доставка, входная дверь, терраса, инженерные сети и отделка — отдельные позиции с ценами ниже. Дополнительные работы сохраняются при смене варианта.</p>
    <details className="vp-compare">
      <summary>Сравнить состав и цены по работам</summary>
      <table>
        <thead><tr><th scope="col">Что входит</th><th scope="col">Комплект</th><th scope="col">Под кровлей</th><th scope="col">С фасадом</th></tr></thead>
        <tbody>
          {[catalog.base, ...services.filter(s => pricedPackages.some(p => p.ids.includes(s.id)))].map(s => <tr key={s.id}>
            <th scope="row">{s.title}<small>{s.price === null ? "По расчёту" : "от " + money(s.price)}</small></th>
            {pricedPackages.map(p => <td key={p.id}>{s.id === catalog.base.id || p.ids.includes(s.id) ? <span aria-label="Входит">✓</span> : <span aria-label="Не входит">—</span>}</td>)}
          </tr>)}
        </tbody>
      </table>
      <button type="button" className="vl-text-button" onClick={() => choose(assembly,"assembly")}>Только комплект, фундамент и сборка · от {money(estimate(assembly).total)} →</button>
    </details>
  </div>;
}
