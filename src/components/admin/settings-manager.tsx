"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import {
  changePasswordAction,
  deleteCertificationAction,
  deleteExperienceAction,
  deleteNowUpdateAction,
  deleteTestimonialAction,
  saveCertificationAction,
  saveExperienceAction,
  saveNowUpdateAction,
  saveSiteSettingsAction,
  saveTestimonialAction,
  toggleNowUpdateAction,
} from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";
import type {
  CertificationDTO,
  DesignStyle,
  ExperienceDTO,
  NowUpdateDTO,
  SectionVisibility,
  SiteSettingsDTO,
  TestimonialDTO,
  ThemeMode,
} from "@/lib/types";

const VISIBILITY_LABELS: { key: keyof SectionVisibility; label: string; group: string }[] = [
  { key: "heroPortrait", label: "Hero Theme-Aware Portrait", group: "Hero" },
  { key: "heroJsonCard", label: "Hero JSON Config Card", group: "Hero" },
  { key: "heroMetrics", label: "Hero Proof Metrics Row", group: "Hero" },
  { key: "heroResumeBtn", label: "Resume PDF Download Button", group: "Hero" },
  { key: "heroPhoneWhatsapp", label: "Public Phone & WhatsApp Buttons", group: "Hero / Contact" },
  { key: "techMarquee", label: "Tech Stack Marquee Strip", group: "Sections" },
  { key: "githubPulse", label: "GitHub Pulse & Contributions", group: "Sections" },
  { key: "projectsSection", label: "Projects Section & Nav", group: "Sections" },
  { key: "apiPlayground", label: "Interactive API Playground", group: "Sections" },
  { key: "experienceSection", label: "Experience Timeline", group: "Sections" },
  { key: "educationCard", label: "Education Card", group: "Sections" },
  { key: "nowFeed", label: "Now / Changelog Feed", group: "Sections" },
  { key: "notesSection", label: "Engineering Notes & Nav", group: "Sections" },
  { key: "newsletterBar", label: "Newsletter Subscribe Bar", group: "Sections" },
  { key: "testimonialsSection", label: "Testimonials Block", group: "Optional" },
  { key: "certificationsSection", label: "Certifications Block", group: "Optional" },
  { key: "contactSection", label: "Contact Section & Nav", group: "Sections" },
];

export function SettingsManager({
  settings,
  experiences,
  nowUpdates,
  testimonials,
  certifications,
}: {
  settings: SiteSettingsDTO;
  experiences: ExperienceDTO[];
  nowUpdates: NowUpdateDTO[];
  testimonials: TestimonialDTO[];
  certifications: CertificationDTO[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState<SiteSettingsDTO>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [newExp, setNewExp] = useState({ role: "", company: "", location: "Pakistan", periodLabel: "", badge: "", highlights: "", visible: true });
  const [newNow, setNewNow] = useState({ dateLabel: "", title: "", description: "", isCurrent: true });
  const [newTest, setNewTest] = useState({ name: "", role: "", company: "", quote: "" });
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [uploadingCert, setUploadingCert] = useState(false);
  const [newCert, setNewCert] = useState({ title: "", issuer: "", yearLabel: "", credentialUrl: "" });
  const [pw, setPw] = useState({ current: "", next: "" });

  const handleCertImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCert(true);
    try {
      const fd = new FormData();
      fd.append("bucket", "note-covers");
      fd.append("file", file);
      fd.append("prefix", "certifications");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Image upload failed.", "error");
        return;
      }
      setNewCert((c) => ({ ...c, credentialUrl: data.url }));
      toast("Certificate image uploaded — click Save/Add to apply!");
    } catch {
      toast("Image upload network error.", "error");
    } finally {
      setUploadingCert(false);
      e.target.value = "";
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveSiteSettingsAction(form);
      if (!res.ok) {
        toast(res.error || "Could not save settings.", "error");
        return;
      }
      toast("Site settings & visibility toggles saved live!");
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPdf(true);
    try {
      const fd = new FormData();
      fd.append("bucket", "resumes");
      fd.append("file", file);
      fd.append("prefix", "cv");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "PDF upload failed.", "error");
        return;
      }
      setForm((f) => ({ ...f, resumePdfUrl: data.url }));
      toast("Resume PDF updated live!");
      router.refresh();
    } catch {
      toast("PDF upload network error.", "error");
    } finally {
      setUploadingPdf(false);
      e.target.value = "";
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await changePasswordAction(pw.current, pw.next);
      if (!res.ok) {
        toast(res.error || "Password change failed.", "error");
        return;
      }
      toast("Password changed & other sessions revoked!");
      setPw({ current: "", next: "" });
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed.", "error");
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-line pb-5">
        <p className="text-xs font-mono text-accent">CONFIGURATION</p>
        <h1 className="display-heading text-2xl sm:text-3xl font-bold mt-0.5">Site Settings &amp; Block Visibility</h1>
        <p className="text-xs text-muted mt-1">
          Control profile info, default aesthetic (Hybrid / Mono / Swiss / Glass), motion, and show/hide any individual section without redeploying.
        </p>
      </div>

      {/* Main Profile + Design + Visibility Form */}
      <form onSubmit={handleSaveSettings} className="space-y-6">
        <div className="surface p-5 sm:p-6 space-y-4">
          <h2 className="font-semibold text-base">Identity, Contact &amp; Presence</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="block space-y-1"><span className="font-mono text-muted">FULL NAME</span><input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" /></label>
            <label className="block space-y-1"><span className="font-mono text-muted">DOMAIN / BRAND LABEL</span><input value={form.domainLabel} onChange={(e) => setForm({ ...form, domainLabel: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" /></label>
            <label className="block space-y-1"><span className="font-mono text-muted">ROLE / SUBTITLE</span><input value={form.roleLabel} onChange={(e) => setForm({ ...form, roleLabel: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" /></label>
            <label className="block space-y-1"><span className="font-mono text-muted">HERO HEADLINE</span><input value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" /></label>
            <label className="block space-y-1 sm:col-span-2"><span className="font-mono text-muted">BIO / SUMMARY</span><textarea rows={2} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" /></label>
            <label className="block space-y-1"><span className="font-mono text-muted">CITY / LOCATION</span><input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" /></label>
            <label className="block space-y-1"><span className="font-mono text-muted">TIMEZONE</span><input value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" /></label>
            <label className="block space-y-1"><span className="font-mono text-muted">AVAILABILITY PILL TEXT</span><input value={form.availabilityText} onChange={(e) => setForm({ ...form, availabilityText: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" /></label>
            <label className="flex items-center gap-2 pt-5 text-xs font-mono cursor-pointer"><input type="checkbox" checked={form.availabilityActive} onChange={(e) => setForm({ ...form, availabilityActive: e.target.checked })} /> Active Green Status Dot</label>
            <label className="block space-y-1"><span className="font-mono text-muted">EMAIL</span><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" /></label>
            <label className="block space-y-1"><span className="font-mono text-muted">PUBLIC PHONE</span><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" /></label>
            <label className="block space-y-1"><span className="font-mono text-muted">WHATSAPP (DIGITS ONLY)</span><input value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" /></label>
            <label className="block space-y-1"><span className="font-mono text-muted">GITHUB USERNAME</span><input value={form.githubUsername} onChange={(e) => setForm({ ...form, githubUsername: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" /></label>
            <label className="block space-y-1"><span className="font-mono text-muted">GITHUB URL</span><input value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" /></label>
            <label className="block space-y-1"><span className="font-mono text-muted">LINKEDIN URL</span><input value={form.linkedinUrl} onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" /></label>
            <label className="block space-y-1"><span className="font-mono text-muted">FIVERR PROFILE URL (OPTIONAL)</span><input value={form.fiverrUrl} onChange={(e) => setForm({ ...form, fiverrUrl: e.target.value })} placeholder="https://www.fiverr.com/shahroz_123" className="w-full px-3 py-2 surface-soft font-mono outline-none" /></label>
            <label className="block space-y-1"><span className="font-mono text-muted">UPWORK PROFILE URL (OPTIONAL)</span><input value={form.upworkUrl} onChange={(e) => setForm({ ...form, upworkUrl: e.target.value })} placeholder="https://www.upwork.com/freelancers/..." className="w-full px-3 py-2 surface-soft font-mono outline-none" /></label>
            <label className="block space-y-1 sm:col-span-2"><span className="font-mono text-muted">CAL.COM / CALENDLY BOOKING URL (OPTIONAL)</span><input value={form.calUrl} onChange={(e) => setForm({ ...form, calUrl: e.target.value })} placeholder="https://cal.com/..." className="w-full px-3 py-2 surface-soft font-mono outline-none" /></label>
          </div>

          <div className="pt-3 border-t border-line flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="font-mono text-muted truncate">Current Resume PDF: <span className="text-[var(--fg)]">{form.resumePdfUrl}</span></div>
            <label className="px-3.5 py-2 btn-ghost font-mono cursor-pointer inline-flex items-center gap-1.5">
              <Upload className="h-3.5 w-3.5" /> {uploadingPdf ? "Uploading PDF..." : "Upload New Resume PDF"}
              <input type="file" accept="application/pdf" className="hidden" onChange={handleResumeUpload} />
            </label>
          </div>
        </div>

        {/* Design & Motion Defaults */}
        <div className="surface p-5 sm:p-6 space-y-4">
          <h2 className="font-semibold text-base">Design System, Theme &amp; Motion Defaults</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
            <label className="block space-y-1">
              <span className="text-muted">DEFAULT DESIGN</span>
              <select
                value={form.defaultDesign}
                onChange={(e) => setForm({ ...form, defaultDesign: e.target.value as DesignStyle })}
                className="w-full px-3 py-2 surface-soft outline-none"
              >
                <option value="hybrid">Hybrid (Bento + Mono)</option>
                <option value="mono">Mono (Supabase / Zed)</option>
                <option value="swiss">Swiss (Editorial Serif)</option>
                <option value="glass">Glass (Spatial Aurora)</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-muted">DEFAULT THEME</span>
              <select
                value={form.defaultTheme}
                onChange={(e) => setForm({ ...form, defaultTheme: e.target.value as ThemeMode })}
                className="w-full px-3 py-2 surface-soft outline-none"
              >
                <option value="dark">Dark Mode</option>
                <option value="light">Light Mode</option>
              </select>
            </label>
            <div className="space-y-2 pt-2">
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.allowDesignSwitch} onChange={(e) => setForm({ ...form, allowDesignSwitch: e.target.checked })} /> Allow visitors to switch 4 designs</label>
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.defaultMotion} onChange={(e) => setForm({ ...form, defaultMotion: e.target.checked })} /> Animations ON by default</label>
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.allowMotionToggle} onChange={(e) => setForm({ ...form, allowMotionToggle: e.target.checked })} /> Show Motion ON/OFF toggle</label>
            </div>
          </div>
        </div>

        {/* Granular Per-Block Visibility Matrix */}
        <div className="surface p-5 sm:p-6 space-y-4">
          <h2 className="font-semibold text-base">Per-Block Visibility Controls (17 Blocks)</h2>
          <p className="text-xs text-muted">Uncheck any block (e.g. GitHub Contributions, API Playground, Projects, Phone) to hide it immediately across the entire site.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {VISIBILITY_LABELS.map((item) => (
              <label key={item.key} className="surface-soft px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer">
                <span>
                  <span className="font-medium block">{item.label}</span>
                  <span className="text-[10px] font-mono text-muted">{item.group}</span>
                </span>
                <input
                  type="checkbox"
                  checked={form.sectionVisibility[item.key]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      sectionVisibility: { ...form.sectionVisibility, [item.key]: e.target.checked },
                    })
                  }
                />
              </label>
            ))}
          </div>
        </div>

        <button type="submit" disabled={saving} className="px-6 py-2.5 text-sm font-semibold btn-accent disabled:opacity-60">
          {saving ? "Saving..." : "Save All Settings & Visibility"}
        </button>
      </form>

      {/* Experience Timeline Manager */}
      <div className="surface p-5 sm:p-6 space-y-4">
        <h2 className="font-semibold text-base">Experience Timeline Entries</h2>
        <div className="space-y-2">
          {experiences.map((exp) => (
            <div key={exp.id} className={`surface-soft p-3 flex items-center justify-between gap-3 text-xs ${editingExpId === exp.id ? "border-[var(--accent)]" : ""}`}>
              <div>
                <div className="font-semibold">
                  {exp.role} — {exp.company}
                  {!exp.visible && <span className="ml-2 text-[10px] font-mono text-muted">(Hidden)</span>}
                </div>
                <div className="font-mono text-muted">{exp.periodLabel} · {exp.highlights.length} bullets</div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  title="Edit experience"
                  onClick={() => {
                    setEditingExpId(exp.id);
                    setNewExp({
                      role: exp.role,
                      company: exp.company,
                      location: exp.location || "Pakistan",
                      periodLabel: exp.periodLabel,
                      badge: exp.badge || "",
                      highlights: exp.highlights.join("\n"),
                      visible: exp.visible,
                    });
                  }}
                  className="p-1.5 text-muted hover:text-accent"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Delete experience"
                  onClick={() => {
                    deleteExperienceAction(exp.id).then(() => {
                      if (editingExpId === exp.id) {
                        setEditingExpId(null);
                        setNewExp({ role: "", company: "", location: "Pakistan", periodLabel: "", badge: "", highlights: "", visible: true });
                      }
                      toast("Removed experience.");
                      router.refresh();
                    });
                  }}
                  className="p-1.5 text-muted hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs pt-2 border-t border-line">
          <input placeholder="Role title" value={newExp.role} onChange={(e) => setNewExp({ ...newExp, role: e.target.value })} className="px-3 py-2 surface-soft outline-none" />
          <input placeholder="Company" value={newExp.company} onChange={(e) => setNewExp({ ...newExp, company: e.target.value })} className="px-3 py-2 surface-soft outline-none" />
          <input placeholder="Period (e.g. Oct 2026 – Present)" value={newExp.periodLabel} onChange={(e) => setNewExp({ ...newExp, periodLabel: e.target.value })} className="px-3 py-2 surface-soft outline-none" />
          <input placeholder="Badge (e.g. Current Role)" value={newExp.badge} onChange={(e) => setNewExp({ ...newExp, badge: e.target.value })} className="px-3 py-2 surface-soft outline-none" />
          <textarea rows={3} placeholder="Highlights (one bullet per line)" value={newExp.highlights} onChange={(e) => setNewExp({ ...newExp, highlights: e.target.value })} className="sm:col-span-2 px-3 py-2 surface-soft outline-none" />
          <label className="sm:col-span-2 flex items-center gap-2 text-xs font-mono cursor-pointer">
            <input type="checkbox" checked={newExp.visible} onChange={(e) => setNewExp({ ...newExp, visible: e.target.checked })} />
            Visible on public site
          </label>
          <div className="sm:col-span-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                if (!newExp.role || !newExp.company) return toast("Role and company required", "error");
                await saveExperienceAction(editingExpId, newExp);
                const wasEdit = Boolean(editingExpId);
                setEditingExpId(null);
                setNewExp({ role: "", company: "", location: "Pakistan", periodLabel: "", badge: "", highlights: "", visible: true });
                toast(wasEdit ? "Experience updated!" : "Experience added!");
                router.refresh();
              }}
              className="px-4 py-2 font-mono btn-accent font-semibold inline-flex items-center gap-1"
            >
              {editingExpId ? "Save Changes" : <><Plus className="h-3.5 w-3.5" /> Add Experience</>}
            </button>
            {editingExpId && (
              <button
                type="button"
                onClick={() => {
                  setEditingExpId(null);
                  setNewExp({ role: "", company: "", location: "Pakistan", periodLabel: "", badge: "", highlights: "", visible: true });
                }}
                className="px-3.5 py-2 font-mono btn-ghost inline-flex items-center gap-1"
              >
                <X className="h-3.5 w-3.5" /> Cancel
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Now / Changelog Manager */}
      <div className="surface p-5 sm:p-6 space-y-4">
        <h2 className="font-semibold text-base">Now / Changelog Updates</h2>
        <div className="space-y-2 text-xs">
          {nowUpdates.map((u) => (
            <div key={u.id} className="surface-soft p-3 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold">{u.dateLabel} — {u.title}</div>
                <div className="text-muted">{u.description}</div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button type="button" onClick={() => toggleNowUpdateAction(u.id, !u.visible).then(() => router.refresh())} className="font-mono text-accent">
                  {u.visible ? "Hide" : "Show"}
                </button>
                <button type="button" onClick={() => deleteNowUpdateAction(u.id).then(() => router.refresh())} className="text-muted hover:text-rose-400">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs pt-2 border-t border-line">
          <input placeholder="DEC 2026" value={newNow.dateLabel} onChange={(e) => setNewNow({ ...newNow, dateLabel: e.target.value })} className="px-3 py-2 surface-soft font-mono outline-none" />
          <input placeholder="Update title" value={newNow.title} onChange={(e) => setNewNow({ ...newNow, title: e.target.value })} className="sm:col-span-2 px-3 py-2 surface-soft outline-none" />
          <input placeholder="Short description" value={newNow.description} onChange={(e) => setNewNow({ ...newNow, description: e.target.value })} className="sm:col-span-3 px-3 py-2 surface-soft outline-none" />
          <button
            type="button"
            onClick={async () => {
              if (!newNow.title) return toast("Title required", "error");
              await saveNowUpdateAction(newNow);
              setNewNow({ dateLabel: "", title: "", description: "", isCurrent: false });
              toast("Now update added!");
              router.refresh();
            }}
            className="justify-self-start px-4 py-2 font-mono btn-ghost inline-flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Add Update
          </button>
        </div>
      </div>

      {/* Optional Testimonials & Certifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="surface p-5 space-y-3 text-xs">
          <h2 className="font-semibold text-sm">Testimonials (toggle block ON above when ready)</h2>
          {testimonials.map((t) => (
            <div key={t.id} className="surface-soft p-3 flex justify-between gap-2">
              <div><strong>{t.name}</strong> ({t.role}) — &ldquo;{t.quote}&rdquo;</div>
              <button type="button" onClick={() => deleteTestimonialAction(t.id).then(() => router.refresh())} className="text-muted hover:text-rose-400 shrink-0"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
          <div className="space-y-2 pt-2 border-t border-line">
            <input placeholder="Person name" value={newTest.name} onChange={(e) => setNewTest({ ...newTest, name: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" />
            <input placeholder="Role & company" value={newTest.role} onChange={(e) => setNewTest({ ...newTest, role: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" />
            <textarea rows={2} placeholder="Quote..." value={newTest.quote} onChange={(e) => setNewTest({ ...newTest, quote: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" />
            <button type="button" onClick={async () => { if (!newTest.name || !newTest.quote) return; await saveTestimonialAction(newTest); setNewTest({ name: "", role: "", company: "", quote: "" }); toast("Testimonial added!"); router.refresh(); }} className="px-3 py-1.5 font-mono btn-ghost">+ Add Testimonial</button>
          </div>
        </div>

        <div className="surface p-5 space-y-3 text-xs">
          <h2 className="font-semibold text-sm">Certifications (toggle block ON above when ready)</h2>
          {certifications.map((c) => {
            const isImg = /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(c.credentialUrl || "");
            return (
              <div key={c.id} className={`surface-soft p-3 flex items-center justify-between gap-2 ${editingCertId === c.id ? "border-[var(--accent)]" : ""}`}>
                <div className="flex items-center gap-2.5 min-w-0">
                  {isImg && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.credentialUrl} alt={c.title} className="h-10 w-14 rounded object-cover border border-line shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="truncate"><strong>{c.title}</strong> — {c.issuer} ({c.yearLabel})</div>
                    {c.credentialUrl && (
                      <a href={c.credentialUrl} target="_blank" rel="noreferrer" className="text-[11px] font-mono text-accent hover:underline">
                        {isImg ? "View image ↗" : "Verify link ↗"}
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    title="Edit / upload picture"
                    onClick={() => {
                      setEditingCertId(c.id);
                      setNewCert({
                        title: c.title,
                        issuer: c.issuer,
                        yearLabel: c.yearLabel,
                        credentialUrl: c.credentialUrl || "",
                      });
                    }}
                    className="p-1.5 text-muted hover:text-accent"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Delete certification"
                    onClick={() => {
                      deleteCertificationAction(c.id).then(() => {
                        if (editingCertId === c.id) {
                          setEditingCertId(null);
                          setNewCert({ title: "", issuer: "", yearLabel: "", credentialUrl: "" });
                        }
                        router.refresh();
                      });
                    }}
                    className="p-1.5 text-muted hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
          <div className="space-y-2 pt-2 border-t border-line">
            <input placeholder="Certification title" value={newCert.title} onChange={(e) => setNewCert({ ...newCert, title: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" />
            <input placeholder="Issuer" value={newCert.issuer} onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" />
            <input placeholder="Year" value={newCert.yearLabel} onChange={(e) => setNewCert({ ...newCert, yearLabel: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" />
            <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
              <input placeholder="Image or verify URL (optional)" value={newCert.credentialUrl} onChange={(e) => setNewCert({ ...newCert, credentialUrl: e.target.value })} className="flex-1 px-3 py-2 surface-soft font-mono outline-none" />
              <label className="px-3 py-2 font-mono btn-ghost cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0">
                <Upload className="h-3.5 w-3.5" /> {uploadingCert ? "Uploading..." : "Upload Picture"}
                <input type="file" accept="image/*" className="hidden" disabled={uploadingCert} onChange={handleCertImageUpload} />
              </label>
            </div>
            {/\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(newCert.credentialUrl || "") && (
              <div className="flex items-center gap-2 pt-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={newCert.credentialUrl} alt="Certificate preview" className="h-14 w-20 rounded object-cover border border-line" />
                <button type="button" onClick={() => setNewCert({ ...newCert, credentialUrl: "" })} className="text-[11px] font-mono text-muted hover:text-rose-400">
                  Remove picture
                </button>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={async () => {
                  if (!newCert.title) return toast("Title required", "error");
                  const res = await saveCertificationAction(newCert, editingCertId);
                  if (!res.ok) return toast(res.error || "Failed to save.", "error");
                  const wasEdit = Boolean(editingCertId);
                  setEditingCertId(null);
                  setNewCert({ title: "", issuer: "", yearLabel: "", credentialUrl: "" });
                  toast(wasEdit ? "Certification updated!" : "Certification added!");
                  router.refresh();
                }}
                className="px-3.5 py-1.5 font-mono btn-accent font-semibold"
              >
                {editingCertId ? "Save Changes" : "+ Add Certification"}
              </button>
              {editingCertId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCertId(null);
                    setNewCert({ title: "", issuer: "", yearLabel: "", credentialUrl: "" });
                  }}
                  className="px-3 py-1.5 font-mono btn-ghost"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Password Change */}
      <form onSubmit={handlePasswordChange} className="surface p-5 sm:p-6 space-y-4 max-w-xl">
        <h2 className="font-semibold text-base">Change Admin Password</h2>
        <p className="text-xs text-muted">Changing your password immediately signs out all other active devices.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <input type="password" required placeholder="Current password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} className="px-3 py-2 surface-soft outline-none" />
          <input type="password" required minLength={10} placeholder="New password (10+ chars)" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} className="px-3 py-2 surface-soft outline-none" />
        </div>
        <button type="submit" className="px-4 py-2 text-xs font-mono btn-ghost">Update Password</button>
      </form>
    </div>
  );
}
