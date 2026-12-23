import { taskOneMaterials } from "./taskOneMaterials";
const palette = ["#1d4ed8", "#0f766e", "#b45309", "#7c3aed", "#be185d", "#475569"];
type Series = {
  label: string;
  values: number[];
};
function readRows(prompt: string) {
  return prompt.split("\n").flatMap(line => {
    const match = line.match(/^([^:]+):\s*(.+\|.+)$/);
    if (!match) return [];
    return [{
      label: match[1],
      cells: match[2].split("|").map(cell => cell.trim())
    }];
  });
}
export function Plot({
  title,
  unit,
  labels,
  series,
  bars = false
}: {
  title: string;
  unit: string;
  labels: string[];
  series: Series[];
  bars?: boolean;
}) {
  const maximum = Math.ceil(Math.max(...series.flatMap(item => item.values)) / 20) * 20;
  const ticks = Array.from({
    length: 5
  }, (_, index) => index * maximum / 4);
  const step = 100 / labels.length;
  const x = (index: number) => (index + 0.5) * step;
  const y = (value: number) => 100 - value / maximum * 100;
  const barWidth = Math.min(8, step * 0.7 / series.length);
  const description = series.map(item => item.label + ": " + item.values.map((value, index) => labels[index] + " " + value).join(", ")).join(". ");
  return <figure className="min-w-0 rounded-lg border border-slate-200 bg-white p-2">
    <figcaption className="px-2 text-sm font-semibold text-slate-900">{title}</figcaption>
    <div className="relative mb-6 ml-8 mr-2 mt-5 aspect-[2.3]" role="img" aria-label={title + ". " + unit + ". " + description}>
      <span aria-hidden="true" className="absolute bottom-full left-0 text-[10px] text-slate-700">{unit}</span>
      {ticks.map(value => <div key={value} aria-hidden="true" className="absolute left-0 right-0 border-t border-slate-200" style={{
        top: y(value) + "%"
      }}>
        <span className="absolute right-full mr-1 -translate-y-1/2 text-[10px] text-slate-600">{value}</span>
      </div>)}
      {labels.map((label, index) => <span key={label} aria-hidden="true" className="absolute top-full mt-1 -translate-x-1/2 text-[10px] text-slate-600" style={{
        left: x(index) + "%"
      }}>{label}</span>)}
      {series.map((item, index) => item.values.map((value, point) => {
        const color = palette[index];
        if (bars) return <span key={item.label + point} aria-hidden="true" className="absolute bottom-0 rounded-t-sm" style={{
          left: x(point) + (index - series.length / 2) * barWidth + "%",
          width: barWidth * 0.88 + "%",
          height: value / maximum * 100 + "%",
          backgroundColor: color
        }} />;
        const pointX = x(point),
          pointY = y(value);
        const nextX = x(point + 1),
          nextY = y(item.values[point + 1]);
        return <div key={item.label + point} aria-hidden="true">
          {point < item.values.length - 1 && <span className="absolute inset-0" style={{
            backgroundColor: color,
            clipPath: "polygon(" + pointX + "% " + (pointY - 0.8) + "%, " + nextX + "% " + (nextY - 0.8) + "%, " + nextX + "% " + (nextY + 0.8) + "%, " + pointX + "% " + (pointY + 0.8) + "%)"
          }} />}
          <span className="absolute z-10 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{
            left: pointX + "%",
            top: pointY + "%",
            backgroundColor: color
          }} />
        </div>;
      }))}
    </div>
    <ul className="flex flex-wrap gap-x-4 gap-y-1 px-2 pb-2 text-xs text-slate-700">
      {series.map((item, index) => <li key={item.label} className="flex items-center gap-1.5"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{
          background: palette[index]
        }} />{item.label}</li>)}
    </ul>
  </figure>;
}
export function Pies({
  categories,
  series
}: {
  categories: string[];
  series: Series[];
}) {
  return <div className="grid gap-3 sm:grid-cols-2">
    {series.map(item => {
      let start = 0;
      const slices = item.values.map((value, index) => {
        const end = start + value;
        const slice = palette[index] + " " + start + "% " + end + "%";
        start = end;
        return slice;
      });
      return <figure key={item.label} className="rounded-lg border border-slate-200 bg-white p-3">
        <figcaption className="text-center text-sm font-semibold">{item.label}</figcaption>
        <div className="mx-auto my-3 aspect-square w-full max-w-36 rounded-full" aria-hidden="true" style={{
          background: "conic-gradient(" + slices.join(", ") + ")"
        }} />
        <ul className="space-y-1 text-xs">{categories.map((category, index) => <li key={category} className="flex items-center justify-between gap-2"><span className="flex items-center gap-1.5"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{
                background: palette[index]
              }} />{category}</span><b>{item.values[index]}%</b></li>)}</ul>
      </figure>;
    })}
  </div>;
}
function CoastalMaps() {
  return <div className="grid gap-3 sm:grid-cols-2">
    {[1990, 2020].map(year => <figure key={year} className="overflow-hidden rounded-lg border border-slate-200 bg-white text-center text-xs">
      <figcaption className="p-2 font-semibold">{year} · North ↑</figcaption>
      <div className="grid gap-2 bg-emerald-50 p-3">
        <div className="rounded bg-emerald-100 px-2 py-3">{year === 1990 ? "Farmland and a few houses" : "Housing estate"}</div>
        {year === 2020 && <span className="mx-auto w-fit border-x-2 border-slate-400 px-2">New connecting road</span>}
      </div>
      <div className="bg-slate-700 px-2 py-2 text-white">West — Main road — East<br />{year === 1990 ? "Village shop" : "Supermarket"}</div>
      <div className="grid grid-cols-2 gap-2 bg-amber-50 p-3">
        <div>Beach{year === 2020 && <><br />Hotel and car park</>}</div>
        <div>{year === 1990 ? "Fishing harbour" : "Marina"}</div>
      </div>
      <div className="bg-sky-100 p-2 text-sky-900">Southern coastline</div>
    </figure>)}
  </div>;
}
export function TaskOneVisual({
  prompt
}: {
  prompt: string;
}) {
  const material = taskOneMaterials.find(item => item.prompt === prompt.trim());
  if (!material) return null;
  const rows = readRows(prompt);
  const toSeries = rows.map(row => ({
    label: row.label,
    values: row.cells.map(Number)
  }));
  let content;
  switch (material.kind) {
    case "Bar Chart":
      content = <Plot title="Weekly exercise by age group" unit="People (%)" labels={rows[0].cells} series={toSeries.slice(1)} bars />;
      break;
    case "Line Graph":
      content = <Plot title="Household energy sources" unit="Households (%)" labels={rows[0].cells} series={toSeries.slice(1)} />;
      break;
    case "Pie Chart":
      content = <Pies categories={rows[0].cells} series={toSeries.slice(1)} />;
      break;
    case "Mixed Charts":
      {
        const times = [rows[4].label + ": " + rows[4].cells[0], ...rows[4].cells.slice(1)].map(cell => cell.split(":").map(part => part.trim()));
        content = <div className="space-y-3">
        <Plot title="Methods of commuting" unit="Commuters (%)" labels={rows[0].cells} series={toSeries.slice(1, 4)} bars />
        <Plot title="Average one-way commute" unit="Minutes" labels={times.map(pair => pair[0])} series={[{
            label: "Average time",
            values: times.map(pair => Number(pair[1]))
          }]} />
      </div>;
        break;
      }
    case "Table":
      content = <div className="overflow-x-auto rounded-lg border border-slate-200"><table className="w-full border-collapse text-left text-xs sm:text-sm">
        <caption className="bg-white p-2 text-left font-semibold">International students enrolled</caption>
        <thead className="bg-slate-100"><tr><th className="p-2" scope="col">Year</th>{rows[0].cells.map(label => <th key={label} className="p-2" scope="col">{label}</th>)}</tr></thead>
        <tbody>{rows.slice(1).map(row => <tr key={row.label} className="border-t border-slate-200 bg-white"><th className="p-2" scope="row">{row.label}</th>{row.cells.map((value, index) => <td key={index} className="p-2 tabular-nums">{value}</td>)}</tr>)}</tbody>
      </table></div>;
      break;
    case "Maps":
      content = <CoastalMaps />;
      break;
    case "Process Diagram":
      {
        const steps = ["Collect and sort used paper", "Remove unsuitable materials", "Mix with water to form pulp", "Screen out staples and small objects", "Clean pulp and remove ink", "Press and dry into sheets", "Cut and package for distribution"];
        content = <figure className="rounded-lg border border-slate-300 bg-white p-3">
          <figcaption className="mb-3 text-center font-semibold">Paper recycling</figcaption>
          <ol className="flex flex-col items-center text-center text-sm">
            {steps.map((step, index) => <li key={step} className="w-full max-w-sm">
              {index > 0 && <div aria-hidden="true" className="mx-auto h-6 w-5 bg-slate-600" style={{ clipPath: "polygon(38% 0,62% 0,62% 55%,95% 55%,50% 100%,5% 55%,38% 55%)" }} />}
              <div className="rounded border border-slate-600 bg-slate-50 p-2">{step}</div>
            </li>)}
          </ol>
        </figure>;
        break;
      }
  }
  return <section className="mt-3 min-w-0" aria-label={material.title + " · 题目图示"}>{content}</section>;
}