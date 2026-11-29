
import { ImageResponse } from "next/og";

export const alt = "Relationsvarnings tidsverktyg och schemageneratorer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: "100%", height: "100%", background: "#172a43", color: "#fff9ec", padding: "64px 80px" }}>
      <div style={{ display: "flex", color: "#b8d6d9", fontSize: 30 }}>Relationsvarning</div>
      <div style={{ display: "flex", fontSize: 60, fontWeight: 700, marginTop: 20 }}>Gratis verktyg för tid och planering</div>
      <div style={{ display: "flex", gap: 24, marginTop: 48 }}>
        {[
          { title: "Visuell timer", color: "#b3dcdf", kind: "circle" },
          { title: "Digital timstock", color: "#f0cf9c", kind: "bars" },
          { title: "Pomodoro-timer", color: "#c5c0ee", kind: "ring" },
          { title: "Scheman och rutiner", color: "#c8e1d5", kind: "plan" },
        ].map(({ title, color, kind }) => (
          <div key={title} style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "center", justifyContent: "center", width: 242, height: 235, borderRadius: 24, background: color, color: "#172a43" }}>
            {kind === "bars" ? <div style={{ display: "flex", gap: 6 }}>{Array.from({ length: 7 }, (_, i) => <div key={i} style={{ width: 19, height: 54, borderRadius: 5, background: i < 5 ? "#664719" : "#dfb77d" }} />)}</div>
              : kind === "plan" ? <div style={{ display: "flex", flexDirection: "column", gap: 8, width: 100 }}>{[100, 78, 92].map((width) => <div key={width} style={{ width, height: 16, borderRadius: 4, background: "#355e57" }} />)}</div>
              : <div style={{ display: "flex", width: 95, height: 95, borderRadius: 50, border: "12px solid #263a60", borderRightColor: "#fff9ec", background: kind === "circle" ? "#263a60" : "transparent" }} />}
            <div style={{ display: "flex", fontSize: 24, fontWeight: 700 }}>{title}</div>
          </div>
        ))}
      </div>
    </div>, size,
  );
}
