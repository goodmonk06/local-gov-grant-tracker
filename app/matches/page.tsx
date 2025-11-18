import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

async function getMatches() {
  const projects = await prisma.projectProfile.findMany({
    include: {
      matchScores: {
        include: {
          grant: true,
        },
        orderBy: {
          score: 'desc',
        },
      },
    },
  });

  return projects;
}

export default async function MatchesPage() {
  const projects = await getMatches();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">マッチング結果</h1>
        <div className="text-sm text-gray-500">
          おすすめの補助金をプロジェクトごとに表示
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500">プロジェクトがありません。</p>
          <p className="text-sm text-gray-400 mt-2">
            /projects からプロジェクトを登録してください。
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm"
            >
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {project.name}
              </h2>

              {project.matchScores.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-md">
                  <p className="text-gray-500">マッチングデータがありません</p>
                  <p className="text-sm text-gray-400 mt-2">
                    npm run match を実行してマッチング処理を実行してください
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {project.matchScores.map((match) => {
                    const reasons = match.reasons as Array<{
                      factor: string;
                      detail: string;
                      score: number;
                    }>;

                    return (
                      <div
                        key={match.id}
                        className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">
                              {match.grant.title}
                            </h3>
                            <div className="flex flex-wrap gap-2">
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                {match.grant.issuer}
                              </span>
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                {match.grant.region}
                              </span>
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                                {match.grant.category}
                              </span>
                            </div>
                          </div>

                          <div className="ml-4 text-right">
                            <div className="text-sm text-gray-500 mb-1">
                              マッチ度
                            </div>
                            <div
                              className={`text-3xl font-bold ${
                                match.score >= 70
                                  ? 'text-green-600'
                                  : match.score >= 50
                                  ? 'text-yellow-600'
                                  : 'text-gray-600'
                              }`}
                            >
                              {match.score.toFixed(0)}
                            </div>
                            <div className="text-xs text-gray-500">/ 100</div>
                          </div>
                        </div>

                        <div className="mb-3">
                          <p className="text-sm text-gray-600">
                            {match.grant.rawText}
                          </p>
                        </div>

                        <div className="mb-3">
                          <div className="text-sm font-medium text-gray-700 mb-2">
                            マッチング理由:
                          </div>
                          <div className="space-y-1">
                            {reasons.map((reason, i) => (
                              <div
                                key={i}
                                className="flex items-center text-sm text-gray-600"
                              >
                                <span className="inline-block w-2 h-2 bg-blue-400 rounded-full mr-2"></span>
                                <span className="font-medium mr-2">
                                  {reason.factor}:
                                </span>
                                <span>{reason.detail}</span>
                                <span className="ml-auto text-blue-600 font-medium">
                                  +{reason.score}点
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                          <div className="text-sm text-gray-500">
                            締切: {new Date(match.grant.deadline).toLocaleDateString('ja-JP')}
                          </div>
                          <a
                            href={match.grant.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          >
                            詳細を見る →
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
