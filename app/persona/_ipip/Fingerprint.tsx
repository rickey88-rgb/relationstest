/** Open ridges and a slightly off-centre whorl, drawn on a 40-unit grid. */
export default function Fingerprint({size=37}:{size?:number}) {
  return <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="currentColor"
    strokeLinecap="round" strokeWidth="1.55" aria-hidden="true">
    <path d="M7.3 8.6C13.2.3 26.6-.6 33 8.6M4 23.8C5.4 20.2 4 16.3 5.6 12M35.3 12.5c2.1 5-.9 11.6.7 14.5"/>
    <path d="M5.2 29.4C10.8 21.7 5.7 16 11 10a12.3 12.3 0 0 1 21.6 8.8c-.2 4.7-1 8.3 1.1 12.2"/>
    <path d="M8.2 32.4c2.3-3.1 3.2-6.4 3.5-9.6M11.9 18.9c0-12.5 17.9-12.2 17.1.1-.4 6.4-1.6 10.1 1.5 15.1"/>
    <path d="M11.8 35C17.9 26.6 13 16 19 14.3c3.4-1 6.8 1.2 6.5 5.2-.3 3.1-.6 5.6-.5 8M25.5 31.7c.5 2 1 3.3 1.9 4.8"/>
    <path d="M15.4 36.8C19 30 18.3 25.9 18.8 19.5c.3-2.7 3.5-2.3 3.3.2-.5 6.7-1.3 12.8 1.3 18.1M19 37.9l.7-2.7"/>
  </svg>;
}
