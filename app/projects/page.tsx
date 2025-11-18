import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

async function getProjects() {
  return await prisma.projectProfile.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">
          プロジェクトプロフィール
        </h1>
        <a
          href="/projects/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          + 新規作成
        </a>
      </div>

      <div className="space-y-4">
        {projects.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <p className="text-gray-500">プロジェクトがありません。</p>
            <p className="text-sm text-gray-400 mt-2">
              新規作成ボタンからプロジェクトを登録してください。
            </p>
          </div>
        ) : (
          projects.map((project) => {
            const tags = project.tags as string[];
            return (
              <div
                key={project.id}
                className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {project.name}
                    </h3>
                    <p className="text-gray-600 mb-3">{project.description}</p>

                    <div className="grid grid-cols-2 gap-4 mb-3">
                      <div>
                        <span className="text-sm text-gray-500">対象地域:</span>
                        <span className="ml-2 text-sm font-medium text-gray-900">
                          {project.targetRegion}
                        </span>
                      </div>
                      <div>
                        <span className="text-sm text-gray-500">予算規模:</span>
                        <span className="ml-2 text-sm font-medium text-gray-900">
                          {project.budgetRange}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {tags.map((tag, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="ml-4 flex flex-col gap-2 items-end">
                    <a
                      href={`/projects/${project.id}/edit`}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      編集
                    </a>
                    <div className="text-xs text-gray-500">
                      {new Date(project.createdAt).toLocaleDateString('ja-JP')}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
