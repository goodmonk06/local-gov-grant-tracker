/**
 * スクレイパーのサンプル実装
 * 実際の運用では、各自治体・省庁のWebサイトからHTMLを取得してパースする
 */

import * as cheerio from 'cheerio';
import { prisma } from '../lib/prisma';

// ダミーHTML（実際は fetch() などで取得）
const DUMMY_HTML = `
<!DOCTYPE html>
<html>
<body>
  <div class="grant-list">
    <div class="grant-item">
      <h2>令和6年度 地域再生可能エネルギー導入支援事業</h2>
      <p class="issuer">環境省</p>
      <p class="region">全国</p>
      <p class="category">環境・エネルギー</p>
      <p class="deadline">2025-03-31</p>
      <p class="url">https://example.go.jp/grant/renewable-energy-2024</p>
      <p class="description">
        地方自治体や地域団体が行う再生可能エネルギー設備導入を支援します。
        太陽光、風力、バイオマスなど幅広い分野が対象です。
      </p>
    </div>

    <div class="grant-item">
      <h2>中小企業デジタル化促進補助金</h2>
      <p class="issuer">経済産業省</p>
      <p class="region">東京都</p>
      <p class="category">IT・DX</p>
      <p class="deadline">2025-06-30</p>
      <p class="url">https://example.go.jp/grant/sme-digital-2024</p>
      <p class="description">
        中小企業のDX推進、業務効率化のためのITツール導入費用を補助します。
        クラウドサービス、AIツールなどが対象となります。
      </p>
    </div>

    <div class="grant-item">
      <h2>観光地域づくり推進事業</h2>
      <p class="issuer">観光庁</p>
      <p class="region">京都府</p>
      <p class="category">観光・地域活性化</p>
      <p class="deadline">2025-05-15</p>
      <p class="url">https://example.go.jp/grant/tourism-kyoto-2024</p>
      <p class="description">
        観光資源の発掘・磨き上げ、受入環境整備を支援します。
        インバウンド対応、多言語化、バリアフリー化などが対象です。
      </p>
    </div>
  </div>
</body>
</html>
`;

interface GrantData {
  title: string;
  issuer: string;
  region: string;
  category: string;
  deadline: Date;
  url: string;
  rawText: string;
}

/**
 * HTMLをパースして補助金データを抽出
 */
function parseGrantHtml(html: string): GrantData[] {
  const $ = cheerio.load(html);
  const grants: GrantData[] = [];

  $('.grant-item').each((_, element) => {
    const $el = $(element);

    const title = $el.find('h2').text().trim();
    const issuer = $el.find('.issuer').text().trim();
    const region = $el.find('.region').text().trim();
    const category = $el.find('.category').text().trim();
    const deadlineStr = $el.find('.deadline').text().trim();
    const url = $el.find('.url').text().trim();
    const description = $el.find('.description').text().trim();

    grants.push({
      title,
      issuer,
      region,
      category,
      deadline: new Date(deadlineStr),
      url,
      rawText: description,
    });
  });

  return grants;
}

/**
 * メイン処理
 */
async function main() {
  console.log('🔍 スクレイピングを開始します...');

  // ダミーHTMLをパース
  const grants = parseGrantHtml(DUMMY_HTML);
  console.log(`📊 ${grants.length}件の補助金情報を抽出しました`);

  // データベースに保存
  for (const grant of grants) {
    try {
      const created = await prisma.grant.create({
        data: grant,
      });
      console.log(`✅ 保存完了: ${created.title}`);
    } catch (error) {
      console.error(`❌ エラー: ${grant.title}`, error);
    }
  }

  console.log('✨ スクレイピング完了');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
