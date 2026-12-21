/** Standard normal CDF; absolute approximation error < 7.5e-8. */
export function normalCdf(z:number) { const x=Math.abs(z),t=1/(1+.2316419*x);const p=1-Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>=0?p:1-p; }
export const percentile = (iq:number) => Math.round(normalCdf((iq-100)/15)*1000)/10;
export const formatPercentile = (value:number) => value.toLocaleString("sv-SE",{minimumFractionDigits:1,maximumFractionDigits:1});
