export type IconName = "grid"|"hexagon"|"clock"|"focus"|"save"|"memory"|"shield"|"check"|"lock"|"chart"|"spark"|"file";
export default function Icon({name}:{name:IconName}) {
  const paths:Record<IconName,React.ReactNode> = {
    grid:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    hexagon:<><path d="M12 2 21 7v10l-9 5-9-5V7Z"/><path d="m12 6 5 5-2 6H8l-1-6Z"/></>,
    clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    focus:<><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><path d="M2 8V3h5m10 0h5v5M2 16v5h5m10 0h5v-5"/></>,
    save:<><path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/></>,
    memory:<><rect x="4" y="4" width="16" height="16" rx="3"/><rect x="8" y="8" width="8" height="8" rx="1"/><path d="M9 2v2m6-2v2M9 20v2m6-2v2M2 9h2m-2 6h2m16-6h2m-2 6h2"/></>,
    shield:<><path d="m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6Z"/><path d="m8 12 3 3 5-6"/></>,
    check:<path d="m5 12 4 4L19 6"/>,
    lock:<><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v3"/><circle cx="12" cy="15" r=".5"/></>,
    chart:<><path d="M3 19h18M5 15l4-7 4 5 5-8"/><circle cx="5" cy="15" r="1"/><circle cx="9" cy="8" r="1"/><circle cx="13" cy="13" r="1"/><circle cx="18" cy="5" r="1"/></>,
    spark:<><path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/><path d="M4 4v4m-2-2h4"/></>,
    file:<><path d="M5 3h9l5 5v13H5Z M14 3v6h5M8 13h8m-8 4h8"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
