import { prisma } from '@/lib/prisma';
import GrantFilter from './filter';

export const dynamic = 'force-dynamic';

async function getGrants(params?: {
  region?: string;
  category?: string;
}) {
  const where: any = {};

  if (params?.region && params.region !== 'all') {
    where.region = { contains: params.region };
  }

  if (params?.category && params.category !== 'all') {
    where.category = { contains: params.category };
  }

  return await prisma.grant.findMany({
    where,
    orderBy: { deadline: 'asc' },
  });
}

async function getFilterOptions() {
  const grants = await prisma.grant.findMany({
    select: {
      region: true,
      category: true,
    },
  });

  const regions = Array.from(new Set(grants.map((g) => g.region)));
  const categories = Array.from(new Set(grants.map((g) => g.category)));

  return { regions, categories };
}

export default async function GrantsPage({
  searchParams,
}: {
  searchParams: { region?: string; category?: string };
}) {
  const grants = await getGrants(searchParams);
  const { regions, categories } = await getFilterOptions();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">補助金一覧</h1>
        <div className="text-sm text-gray-500">全{grants.length}件</div>
      </div>

      {/* フィルター */}
      <GrantFilter regions={regions} categories={categories} />

      {/* 補助金リスト */}
      <div className="space-y-4">
        {grants.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <p className="text-gray-500">補助金データがありません。</p>
            <p className="text-sm text-gray-400 mt-2">
              npm run scrape を実行してサンプルデータを投入してください。
            </p>
          </div>
        ) : (
          grants.map((grant) => (
            <div
              key={grant.id}
              className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {grant.title}
                  </h3>
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {grant.issuer}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {grant.region}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                      {grant.category}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mb-3">{grant.rawText}</p>
                  <a
                    href={grant.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    詳細を見る →
                  </a>
                </div>
                <div className="ml-4 text-right">
                  <div className="text-sm text-gray-500">締切</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {new Date(grant.deadline).toLocaleDateString('ja-JP')}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
