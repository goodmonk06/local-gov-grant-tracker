export default function Home() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900">
          補助金マッチングトラッカーへようこそ
        </h2>
        <p className="mt-4 text-lg text-gray-600">
          地方自治体・省庁の補助金情報を集約し、自社プロジェクトとのマッチ度を可視化します
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <a
          href="/grants"
          className="block p-6 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
        >
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            📋 補助金一覧
          </h3>
          <p className="text-gray-600">
            収集した補助金・助成金情報を一覧表示。地域やカテゴリでフィルタリング可能です。
          </p>
        </a>

        <a
          href="/projects"
          className="block p-6 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
        >
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            🎯 プロジェクト管理
          </h3>
          <p className="text-gray-600">
            自社のプロジェクトプロフィールを登録・編集します。
          </p>
        </a>

        <a
          href="/matches"
          className="block p-6 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
        >
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            ⭐ マッチング結果
          </h3>
          <p className="text-gray-600">
            プロジェクトごとにおすすめの補助金をランキング形式で表示します。
          </p>
        </a>
      </div>

      <div className="mt-12 p-6 bg-blue-50 rounded-lg border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">
          🚀 セットアップ手順
        </h3>
        <ol className="list-decimal list-inside space-y-2 text-blue-800">
          <li>データベース接続を設定（.env ファイル）</li>
          <li>npm run scrape でサンプル補助金データを投入</li>
          <li>/projects からプロジェクトプロフィールを登録</li>
          <li>npm run match でマッチング処理を実行</li>
          <li>/matches で結果を確認</li>
        </ol>
      </div>
    </div>
  );
}
