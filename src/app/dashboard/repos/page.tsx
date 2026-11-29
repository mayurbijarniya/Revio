import { redirect } from "next/navigation";
import { FolderGit2 } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { PageContainer, PageHeader } from "@/components/ui/app-shell";
import { RepoList } from "./repo-list";

export default async function ReposPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <PageContainer>
      <PageHeader
        icon={FolderGit2}
        title="Repositories"
        description="Connect your GitHub repositories to enable AI-powered code reviews"
      />
      <RepoList />
    </PageContainer>
  );
}
