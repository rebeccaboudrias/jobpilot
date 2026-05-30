import { Document, Page, View, Text, StyleSheet } from '@react-pdf/renderer'
import type { ResumeData } from './resume-data'

// ── Classic Template ──────────────────────────────────────────────
const classicStyles = StyleSheet.create({
  page: { padding: 48, fontFamily: 'Times-Roman', fontSize: 11, color: '#1a1a1a' },
  name: { fontSize: 22, fontFamily: 'Times-Bold', textAlign: 'center', marginBottom: 4 },
  headline: { fontSize: 12, textAlign: 'center', color: '#555', marginBottom: 4 },
  contact: { fontSize: 10, textAlign: 'center', color: '#555', marginBottom: 16 },
  divider: { borderBottomWidth: 1, borderBottomColor: '#1a1a1a', marginBottom: 8 },
  sectionTitle: { fontSize: 12, fontFamily: 'Times-Bold', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 },
  body: { fontSize: 11, lineHeight: 1.5, marginBottom: 4 },
  expTitle: { fontFamily: 'Times-Bold', fontSize: 11 },
  expMeta: { fontSize: 10, color: '#555', marginBottom: 3 },
  section: { marginBottom: 14 },
  skillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  skill: { fontSize: 10, backgroundColor: '#f0f0f0', padding: '2 6', borderRadius: 2 },
})

export function ClassicPDF({ data }: { data: ResumeData }) {
  return (
    <Document>
      <Page size="A4" style={classicStyles.page}>
        <Text style={classicStyles.name}>{data.full_name}</Text>
        <Text style={classicStyles.headline}>{data.headline}</Text>
        <Text style={classicStyles.contact}>{data.email}</Text>
        <View style={classicStyles.divider} />

        {data.summary ? (
          <View style={classicStyles.section}>
            <Text style={classicStyles.sectionTitle}>Summary</Text>
            <Text style={classicStyles.body}>{data.summary}</Text>
          </View>
        ) : null}

        {data.skills.length > 0 ? (
          <View style={classicStyles.section}>
            <Text style={classicStyles.sectionTitle}>Skills</Text>
            <Text style={classicStyles.body}>{data.skills.join(' • ')}</Text>
          </View>
        ) : null}

        {data.experience.length > 0 ? (
          <View style={classicStyles.section}>
            <Text style={classicStyles.sectionTitle}>Experience</Text>
            {data.experience.map((exp, i) => (
              <View key={i} style={{ marginBottom: 8 }}>
                <Text style={classicStyles.expTitle}>{exp.title} — {exp.company}</Text>
                <Text style={classicStyles.expMeta}>{exp.start_date} – {exp.end_date || 'Present'}</Text>
                <Text style={classicStyles.body}>{exp.description}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {data.education.length > 0 ? (
          <View style={classicStyles.section}>
            <Text style={classicStyles.sectionTitle}>Education</Text>
            {data.education.map((edu, i) => (
              <View key={i} style={{ marginBottom: 4 }}>
                <Text style={classicStyles.expTitle}>{edu.degree} in {edu.field}</Text>
                <Text style={classicStyles.expMeta}>{edu.school} · {edu.graduation_year}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  )
}

// ── Modern Template ───────────────────────────────────────────────
const modernStyles = StyleSheet.create({
  page: { flexDirection: 'row', fontFamily: 'Helvetica', fontSize: 10, color: '#1a1a1a' },
  sidebar: { width: 180, backgroundColor: '#1e293b', padding: 24, color: '#fff' },
  main: { flex: 1, padding: 32 },
  sidebarName: { fontSize: 16, fontFamily: 'Helvetica-Bold', color: '#fff', marginBottom: 4 },
  sidebarHeadline: { fontSize: 9, color: '#94a3b8', marginBottom: 16, lineHeight: 1.4 },
  sidebarSection: { marginBottom: 16 },
  sidebarTitle: { fontSize: 8, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 },
  sidebarBody: { fontSize: 9, color: '#e2e8f0', lineHeight: 1.5 },
  sidebarSkill: { fontSize: 9, color: '#e2e8f0', marginBottom: 2 },
  sectionTitle: { fontSize: 12, fontFamily: 'Helvetica-Bold', color: '#1e293b', marginBottom: 8, borderBottomWidth: 2, borderBottomColor: '#1e293b', paddingBottom: 3 },
  section: { marginBottom: 16 },
  expTitle: { fontFamily: 'Helvetica-Bold', fontSize: 10, marginBottom: 1 },
  expMeta: { fontSize: 9, color: '#64748b', marginBottom: 3 },
  body: { fontSize: 10, lineHeight: 1.5 },
})

export function ModernPDF({ data }: { data: ResumeData }) {
  return (
    <Document>
      <Page size="A4" style={modernStyles.page}>
        <View style={modernStyles.sidebar}>
          <Text style={modernStyles.sidebarName}>{data.full_name}</Text>
          <Text style={modernStyles.sidebarHeadline}>{data.headline}</Text>

          <View style={modernStyles.sidebarSection}>
            <Text style={modernStyles.sidebarTitle}>Contact</Text>
            <Text style={modernStyles.sidebarBody}>{data.email}</Text>
          </View>

          {data.skills.length > 0 ? (
            <View style={modernStyles.sidebarSection}>
              <Text style={modernStyles.sidebarTitle}>Skills</Text>
              {data.skills.map((s, i) => (
                <Text key={i} style={modernStyles.sidebarSkill}>• {s}</Text>
              ))}
            </View>
          ) : null}

          {data.education.length > 0 ? (
            <View style={modernStyles.sidebarSection}>
              <Text style={modernStyles.sidebarTitle}>Education</Text>
              {data.education.map((edu, i) => (
                <View key={i} style={{ marginBottom: 6 }}>
                  <Text style={{ fontSize: 9, color: '#e2e8f0', fontFamily: 'Helvetica-Bold' }}>{edu.degree}</Text>
                  <Text style={modernStyles.sidebarBody}>{edu.field}</Text>
                  <Text style={modernStyles.sidebarBody}>{edu.school} · {edu.graduation_year}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <View style={modernStyles.main}>
          {data.summary ? (
            <View style={modernStyles.section}>
              <Text style={modernStyles.sectionTitle}>Profile</Text>
              <Text style={modernStyles.body}>{data.summary}</Text>
            </View>
          ) : null}

          {data.experience.length > 0 ? (
            <View style={modernStyles.section}>
              <Text style={modernStyles.sectionTitle}>Experience</Text>
              {data.experience.map((exp, i) => (
                <View key={i} style={{ marginBottom: 10 }}>
                  <Text style={modernStyles.expTitle}>{exp.title}</Text>
                  <Text style={modernStyles.expMeta}>{exp.company} · {exp.start_date} – {exp.end_date || 'Present'}</Text>
                  <Text style={modernStyles.body}>{exp.description}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </Page>
    </Document>
  )
}

// ── Minimal Template ──────────────────────────────────────────────
const minimalStyles = StyleSheet.create({
  page: { padding: 52, fontFamily: 'Helvetica', fontSize: 10, color: '#222' },
  name: { fontSize: 24, fontFamily: 'Helvetica-Bold', marginBottom: 2 },
  meta: { fontSize: 10, color: '#666', marginBottom: 24 },
  sectionTitle: { fontSize: 9, textTransform: 'uppercase', letterSpacing: 2, color: '#999', marginBottom: 8 },
  divider: { borderBottomWidth: 0.5, borderBottomColor: '#ddd', marginBottom: 10 },
  section: { marginBottom: 18 },
  expTitle: { fontFamily: 'Helvetica-Bold', fontSize: 10, marginBottom: 1 },
  expMeta: { fontSize: 9, color: '#888', marginBottom: 3 },
  body: { fontSize: 10, lineHeight: 1.6, color: '#333' },
  skillsRow: { fontSize: 10, color: '#333', lineHeight: 1.6 },
})

export function MinimalPDF({ data }: { data: ResumeData }) {
  return (
    <Document>
      <Page size="A4" style={minimalStyles.page}>
        <Text style={minimalStyles.name}>{data.full_name}</Text>
        <Text style={minimalStyles.meta}>{data.headline}  ·  {data.email}</Text>

        {data.summary ? (
          <View style={minimalStyles.section}>
            <Text style={minimalStyles.sectionTitle}>About</Text>
            <View style={minimalStyles.divider} />
            <Text style={minimalStyles.body}>{data.summary}</Text>
          </View>
        ) : null}

        {data.experience.length > 0 ? (
          <View style={minimalStyles.section}>
            <Text style={minimalStyles.sectionTitle}>Experience</Text>
            <View style={minimalStyles.divider} />
            {data.experience.map((exp, i) => (
              <View key={i} style={{ marginBottom: 10 }}>
                <Text style={minimalStyles.expTitle}>{exp.title}  ·  {exp.company}</Text>
                <Text style={minimalStyles.expMeta}>{exp.start_date} – {exp.end_date || 'Present'}</Text>
                <Text style={minimalStyles.body}>{exp.description}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {data.skills.length > 0 ? (
          <View style={minimalStyles.section}>
            <Text style={minimalStyles.sectionTitle}>Skills</Text>
            <View style={minimalStyles.divider} />
            <Text style={minimalStyles.skillsRow}>{data.skills.join('  ·  ')}</Text>
          </View>
        ) : null}

        {data.education.length > 0 ? (
          <View style={minimalStyles.section}>
            <Text style={minimalStyles.sectionTitle}>Education</Text>
            <View style={minimalStyles.divider} />
            {data.education.map((edu, i) => (
              <View key={i} style={{ marginBottom: 4 }}>
                <Text style={minimalStyles.expTitle}>{edu.degree} in {edu.field}</Text>
                <Text style={minimalStyles.expMeta}>{edu.school} · {edu.graduation_year}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  )
}
