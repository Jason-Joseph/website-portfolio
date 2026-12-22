import { esc, type Content } from "./esc";
import { sectionLabel } from "./sections";

/** The flight-delay story: a zero-baseline bar chart beside its lines. */
export function renderSignal(c: Content): string {
  const s = c.signal;
  const bars = s.days
    .map((d, i) => {
      const cls = [i === s.worstIndex ? "worst" : "", i === s.bestIndex ? "best" : ""].join(" ").trim();
      return `<div class="bar-col${cls ? ` ${cls}` : ""}" style="--h:${(d.minutes / s.axisMax) * 100}%"><span class="v">${d.minutes.toFixed(1)}</span><i aria-hidden="true"></i><b>${esc(d.day)}</b></div>`;
    })
    .join("");
  const rows = s.days.map((d) => `<tr><th scope="row">${esc(d.day)}</th><td>${d.minutes.toFixed(1)} minutes</td></tr>`).join("");
  return `<section class="sec signal" id="signal">${sectionLabel("the signal")}<h2>The Signal</h2>
  <div class="signal-grid">
    <div class="signal-text">
      <p class="big"><span class="fig">${s.totalFlights.toLocaleString("en-US")}</span> flights</p>
      <p>${esc(s.lines.lead)}</p>
      <p>${esc(s.lines.axis)}</p>
      <p>${esc(s.lines.worst)}</p>
      <p class="finding">${esc(s.lines.best)}</p>
      <p class="method">${esc(s.method)}</p>
      <a class="btn btn-ghost btn-sm" href="${esc(s.notebook)}" target="_blank" rel="noopener">View the notebook ↗</a>
    </div>
    <figure class="chart" aria-hidden="true">
      <div class="axis"><span>${s.axisMax} min</span><span>0</span></div>
      <div class="bars">${bars}</div>
    </figure>
    <div class="sr-only"><table><caption>Average total flight delay by day of week, from ${s.totalFlights.toLocaleString("en-US")} US domestic flights, 2002 to 2003</caption><tbody>${rows}</tbody></table></div>
  </div>
</section>`;
}
