import { createClient } from "@/lib/supabase/server";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { FolderOpen, Plus, ArrowRight } from "lucide-react";
import Link from "next/link";
import { LOCALE_OPTIONS } from "@/types";

export default async function ProjectsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: projects } = await supabase
    .from("projects")
    .select("*, brands!inner(name, profile_id, primary_color)")
    .eq("brands.profile_id", user!.id)
    .order("updated_at", { ascending: false });

  function getLocaleFlag(code: string) {
    return LOCALE_OPTIONS.find((l) => l.code === code)?.flag ?? "🌐";
  }

  return (
    <DashboardLayout title="Projects">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {projects?.length ?? 0} project{projects?.length !== 1 ? "s" : ""}
          </p>
          <Button asChild>
            <Link href="/projects/new" className="gap-2">
              <Plus className="h-4 w-4" /> New Project
            </Link>
          </Button>
        </div>

        {!projects || projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border py-20 text-center">
            <FolderOpen className="h-12 w-12 text-muted-foreground/40" />
            <p className="mt-3 font-medium">No projects yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Create a project to start localizing content
            </p>
            <Button asChild className="mt-4">
              <Link href="/projects/new">
                <Plus className="me-2 h-4 w-4" /> Create Project
              </Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {projects.map((project) => {
              const brand = project.brands as { name: string; primary_color: string | null };
              return (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <Card className="cursor-pointer transition-colors hover:bg-accent/50">
                    <CardContent className="flex items-center gap-4 p-4">
                      <div
                        className="h-10 w-10 shrink-0 rounded-lg"
                        style={{ backgroundColor: brand.primary_color ?? "#6366f1" }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{project.name}</p>
                        <p className="text-xs text-muted-foreground">{brand.name}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm">
                          {getLocaleFlag(project.source_locale)} → {getLocaleFlag(project.target_locale)}
                        </span>
                        <Badge
                          variant={
                            project.status === "completed"
                              ? "success"
                              : project.status === "in_progress"
                              ? "warning"
                              : "secondary"
                          }
                        >
                          {project.status.replace("_", " ")}
                        </Badge>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
