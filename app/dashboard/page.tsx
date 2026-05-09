import { createClient } from "@/lib/supabase/server";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Layers, FolderOpen, Globe, ArrowRight } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [{ count: brandCount }, { count: projectCount }] = await Promise.all([
    supabase.from("brands").select("*", { count: "exact", head: true }).eq("profile_id", user!.id),
    supabase
      .from("projects")
      .select("*, brands!inner(profile_id)", { count: "exact", head: true })
      .eq("brands.profile_id", user!.id),
  ]);

  const { data: recentProjects } = await supabase
    .from("projects")
    .select("*, brands!inner(name, profile_id)")
    .eq("brands.profile_id", user!.id)
    .order("updated_at", { ascending: false })
    .limit(5);

  const stats = [
    { label: "Brands", value: brandCount ?? 0, icon: Layers, href: "/brands" },
    { label: "Projects", value: projectCount ?? 0, icon: FolderOpen, href: "/projects" },
    { label: "Languages", value: 3, icon: Globe, href: "/projects" },
  ];

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-8">
        {/* Stats row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, icon: Icon, href }) => (
            <Link key={label} href={href}>
              <Card className="cursor-pointer transition-shadow hover:shadow-md">
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-heading font-bold">{value}</p>
                    <p className="text-sm text-muted-foreground">{label}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Recent projects */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Projects</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/projects" className="gap-1">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentProjects && recentProjects.length > 0 ? (
              <div className="space-y-2">
                {recentProjects.map((project) => (
                  <Link key={project.id} href={`/projects/${project.id}`}>
                    <div className="flex items-center justify-between rounded-lg border border-border p-3 transition-colors hover:bg-accent">
                      <div>
                        <p className="text-sm font-medium">{project.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {(project.brands as { name: string })?.name} • {project.source_locale} → {project.target_locale}
                        </p>
                      </div>
                      <Badge
                        variant={
                          project.status === "completed"
                            ? "success"
                            : project.status === "in_progress"
                            ? "warning"
                            : "secondary"
                        }
                      >
                        {project.status}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <FolderOpen className="h-10 w-10 text-muted-foreground/50" />
                <p className="mt-3 text-sm text-muted-foreground">No projects yet</p>
                <Button asChild size="sm" className="mt-4">
                  <Link href="/projects/new">Create your first project</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
