// Simple, dependency-free charts built with HTML + CSS.
// Design choices (see docs/HCI_Documentation.md, Lab 10 colour theory):
//  * One colour per chart — every chart shows a single series, so no legend is needed.
//  * Every bar has a visible value label, so colour is never the only cue.
//  * Bars show a tooltip on hover/focus, and each chart can switch to a table view.

import { useState } from 'react';
import { ChartColumn, Table2 } from 'lucide-react';

function ChartFrame({ title, description, data, formatValue, children }) {
  const [asTable, setAsTable] = useState(false);
  return (
    <figure className="chart">
      <div className="chart-head">
        <figcaption>
          <span className="chart-title">{title}</span>
          {description && <span className="chart-description">{description}</span>}
        </figcaption>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setAsTable((v) => !v)}
          aria-pressed={asTable}
        >
          {asTable ? <ChartColumn size={16} aria-hidden="true" /> : <Table2 size={16} aria-hidden="true" />}
          {asTable ? 'Show chart' : 'Show table'}
        </button>
      </div>
      {asTable ? (
        <table className="table table-compact">
          <thead>
            <tr><th scope="col">Item</th><th scope="col" className="num">Amount</th></tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.label}><td>{d.label}</td><td className="num">{formatValue(d.value)}</td></tr>
            ))}
          </tbody>
        </table>
      ) : (
        children
      )}
    </figure>
  );
}

/** Vertical columns — used for change over time (monthly expenses). */
export function ColumnChart({ title, description, data, formatValue }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <ChartFrame title={title} description={description} data={data} formatValue={formatValue}>
      <div className="column-chart" role="list">
        {data.map((d) => (
          <div className="column" key={d.label} role="listitem" tabIndex={0} aria-label={`${d.label}: ${formatValue(d.value)}`}>
            <span className="column-value">{d.value > 0 ? formatValue(d.value).replace('Rs ', '') : '–'}</span>
            <div className="column-track">
              <div className="column-bar" style={{ height: `${(d.value / max) * 100}%` }} />
            </div>
            <span className="column-label">{d.label}</span>
            <span className="chart-tooltip" role="presentation">{d.label}: {formatValue(d.value)}</span>
          </div>
        ))}
      </div>
    </ChartFrame>
  );
}

/** Horizontal bars — used to compare categories or vehicles (magnitude). */
export function BarList({ title, description, data, formatValue, emptyText = 'No data for the selected filters.' }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <ChartFrame title={title} description={description} data={data} formatValue={formatValue}>
      {data.length === 0 ? (
        <p className="muted">{emptyText}</p>
      ) : (
        <ul className="bar-list">
          {data.map((d) => (
            <li key={d.label} className="bar-row">
              <div className="bar-row-text">
                <span>{d.label}</span>
                <span className="bar-row-value">
                  {formatValue(d.value)} <span className="muted">({Math.round((d.value / total) * 100)}%)</span>
                </span>
              </div>
              <div className="bar-track" aria-hidden="true">
                <div className="bar-fill" style={{ width: `${(d.value / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </ChartFrame>
  );
}
