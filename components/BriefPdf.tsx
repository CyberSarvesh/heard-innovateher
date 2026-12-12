"use client";
import { Document, Page, Text, View, StyleSheet, Svg, Rect, Path, Line, pdf } from "@react-pdf/renderer";
import { PLOT, painBars } from "@/lib/painPicture";
import type { BriefData } from "@/lib/brief";
import { cap } from "@/lib/insights";

const INK = "#2a1f2d", MUTED = "#6e6170", LINE = "#eadfd6", MULBERRY = "#7a3e65", TERRA = "#e07a5f";
const s = StyleSheet.create({
  page: { padding: 40, fontSize: 10, color: INK, fontFamily: "Helvetica", lineHeight: 1.4 },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", borderBottomWidth: 1, borderBottomColor: LINE, paddingBottom: 8 },
  title: { fontSize: 20, fontFamily: "Times-Bold" },
  brand: { fontSize: 16, fontFamily: "Times-Bold" },
  meta: { color: MUTED, fontSize: 8, marginTop: 4 },
  h: { fontSize: 8, letterSpacing: 1, color: MULBERRY, fontFamily: "Helvetica-Bold", marginTop: 12, marginBottom: 3, textTransform: "uppercase" },
  row: { flexDirection: "row", borderTopWidth: 0.5, borderTopColor: LINE, paddingVertical: 3 },
  c1: { flex: 3 }, c2: { flex: 1, textAlign: "right" },
  bullet: { marginLeft: 8, marginBottom: 2 },
  foot: { position: "absolute", bottom: 24, left: 40, right: 40, borderTopWidth: 0.5, borderTopColor: LINE, paddingTop: 6, color: MUTED, fontSize: 8 },
});

export function BriefPdf({ b }: { b: BriefData }) {
  return (
    <Document title="Doctor visit brief" author="Heard">
      <Page size="A4" style={s.page}>
        <View style={s.head}>
          <Text style={s.title}>Doctor visit brief</Text>
          <Text style={s.brand}>Heard<Text style={{ color: TERRA }}>.</Text></Text>
        </View>
        <Text style={s.meta}>Period covered: {b.from} to {b.to} · {b.daysLogged} days logged</Text>

        <Text style={s.h}>Reason for visit</Text>
        <Text>{b.reason || "Not provided"}. Top concern: {b.concern || "not provided"}.</Text>

        {b.days.length > 0 && (<View wrap={false}>
          <Text style={s.h}>Pain by day</Text>
          <Svg width={515} height={(515 * PLOT.base + 515 * 12) / PLOT.w} viewBox={`0 0 ${PLOT.w} ${PLOT.base + 12}`}>
            {[0, 5, 10].map((v) => { const y = PLOT.base - (v / 10) * (PLOT.base - PLOT.top); return <Line key={v} x1={PLOT.left} x2={PLOT.w} y1={y} y2={y} stroke={LINE} strokeWidth={1} />; })}
            {painBars(b.days).filter((x) => x.h > 0).map((x) => <Rect key={x.day.date} x={x.x} y={x.y} width={x.w} height={x.h} fill={MULBERRY} />)}
            {painBars(b.days).filter((x) => x.day.periodStart).map((x) => <Path key={x.day.date} d={`M ${x.x + x.w / 2} ${PLOT.base + 3} l 4 7 h -8 Z`} fill={TERRA} />)}
          </Svg>
          <Text style={s.meta}>{b.days[0].date} to {b.days[b.days.length - 1].date}. Taller bar, more pain (0 to 10). Triangle: period started. Empty: nothing logged.</Text>
        </View>)}

        <Text style={s.h}>Key symptoms</Text>
        <View style={[s.row, { borderTopWidth: 0 }]}><Text style={[s.c1, { color: MUTED }]}>Symptom</Text><Text style={[s.c2, { color: MUTED }]}>Days · avg · max</Text></View>
        {b.stats.map((x) => (
          <View key={x.name} style={s.row}><Text style={s.c1}>{cap(x.name)}</Text><Text style={s.c2}>{x.days} · {x.avgSeverity} · {x.maxSeverity}/10</Text></View>
        ))}

        {b.patterns.length > 0 && (<>
          <Text style={s.h}>Cycle-linked patterns</Text>
          {b.patterns.map((p) => <Text key={p} style={s.bullet}>- {p}</Text>)}
        </>)}

        <Text style={s.h}>Impact on daily life</Text>
        <Text>{b.impact.school} missed school day(s), {b.impact.work} missed work day(s), {b.impact.cancelled} cancelled plan(s).</Text>

        <Text style={s.h}>Treatments tried</Text>
        <Text>{b.tried || "Not provided"}</Text>

        {b.quotes.length > 0 && (<>
          <Text style={s.h}>In my own words</Text>
          {b.quotes.map((q) => <Text key={q.date} style={s.bullet}>{q.date}, pain {q.pain}/10: "{q.text}"</Text>)}
        </>)}

        <Text style={s.h}>Questions I would like to ask</Text>
        {b.questions.map((q, i) => <Text key={q} style={s.bullet}>{i + 1}. {q}</Text>)}

        <Text style={s.foot} fixed>{b.footer}</Text>
      </Page>
    </Document>
  );
}

export async function downloadBriefPdf(b: BriefData) {
  const blob = await pdf(<BriefPdf b={b} />).toBlob();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `heard-brief-${b.to}.pdf`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
