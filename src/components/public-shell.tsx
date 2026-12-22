import { Navbar } from "./navbar";
import { Footer } from "./footer";
import { CommandPalette } from "./command-palette";
import type { NoteDTO, ProjectDTO, SiteSettingsDTO } from "@/lib/types";

export function PublicShell({
  settings,
  projects,
  notes,
  children,
}: {
  settings: SiteSettingsDTO;
  projects: ProjectDTO[];
  notes: NoteDTO[];
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar settings={settings} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <CommandPalette settings={settings} projects={projects} notes={notes} />
    </>
  );
}
