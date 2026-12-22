import {
  getCertifications,
  getExperiences,
  getNowUpdates,
  getSiteSettings,
  getTestimonials,
} from "@/lib/data";
import { SettingsManager } from "@/components/admin/settings-manager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [settings, experiences, nowUpdates, testimonials, certifications] = await Promise.all([
    getSiteSettings(),
    getExperiences({ includeHidden: true }),
    getNowUpdates({ includeHidden: true }),
    getTestimonials({ includeHidden: true }),
    getCertifications({ includeHidden: true }),
  ]);

  return (
    <SettingsManager
      settings={settings}
      experiences={experiences}
      nowUpdates={nowUpdates}
      testimonials={testimonials}
      certifications={certifications}
    />
  );
}
