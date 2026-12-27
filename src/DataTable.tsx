import { covered, targetStatus, type ClientSummary } from "./api";
import { BAR_SERIES } from "./chartOption";
import { longMonth, money } from "./format";

export default function DataTable({ client }: { client: ClientSummary }) {
  const cur = client.fxCurrency;
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label="Position summary table">
      <table>
        <caption className="sr-only">
          Monthly position summary for {client.clientName}, amounts in {cur}
        </caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            {BAR_SERIES.map((s) => (
              <th scope="col" key={s.key}>{s.name}</th>
            ))}
            <th scope="col">Total covered</th>
            <th scope="col">Forecast</th>
            <th scope="col">Target range</th>
          </tr>
        </thead>
        <tbody>
          {client.summary.map((m) => {
            const total = covered(m);
            const status = targetStatus(m);
            return (
              <tr key={m.month}>
                <th scope="row">{longMonth(m.month)}</th>
                {BAR_SERIES.map((s) => (
                  <td key={s.key}>{money(m[s.key], cur)}</td>
                ))}
                <td className="strong">
                  {money(total, cur)}
                  {status !== "in" && (
                    <span className={`flag ${status}`}>{status === "below" ? "Below min" : "Above max"}</span>
                  )}
                </td>
                <td>{money(m.forecastAmount, cur)}</td>
                <td>
                  {money(m.targetMinAmount, cur)} – {money(m.targetMaxAmount, cur)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
