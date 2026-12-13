# 推し活診断のLINE確認（管理者用）

PRのままPreviewで確認する。mainへのマージ、本番環境の変更、本番LIFFの変更は別途承認後に行う。GitHub PagesではAPIが動かない。

## 1. Previewを用意

1. forkの差分とデプロイ対象を確認し、VercelのPreviewを承認する。forkで環境変数を使えない場合は管理者のリポジトリの検証専用ブランチにPRのheadを取り込み、そこからPreviewを作成する。Production Branchに直接取り込まない。Root Directoryは docs/。既存プロジェクトに権限がない場合は管理者に依頼する。
2. Preview専用のUpstash Redisを用意する。RESTでSET、EXISTS、EVALが使えることを確認する。保存先を本番と共有しない。新規契約・費用が発生する場合は管理者に確認する。
3. VercelのPreview環境の対象ブランチに下記を設定し再デプロイする。秘密値は管理画面から直接登録し、チャット・ログ・Gitに貼らない。Vercelのシステム環境変数を有効にする。
   - MATSURU_LIFF_ID = 2013158623-oPcQAlB4
   - MATSURU_REDIS_REST_URL = 検証用DBのREST URL
   - MATSURU_REDIS_REST_TOKEN = 同じDBの書き込み可能なRESTトークン
4. 固定のブランチURLか検証専用ホストを使う。SafariとLINEで**同一ホスト**が必要。LINEのWebViewからもVercelログインなしで開けることを確認する。プロジェクト全体の保護を解除しない。必要なら検証用の分離環境を使用する。
5. LINE Developersでチャネル2013158623の「matsuru test」のみ変更する。変更前のEndpointを控える。Endpointを https://検証ホスト/16stan/line/ に設定。Full、profile、友だち追加オプション On (aggressive)。リンク済み公式アカウント @373otocc を確認する。従来のGitHub Pagesのテスト導線とは併用できないため、検証後の戻し方を管理者と決める。テストでも実際の公式アカウントが対象になる。
6. Safariで https://検証ホスト/16stan/ を開く。デプロイ固有の別ホストや末尾の異なるURLを混ぜない。専用ページのパスがトップページに書き換わっていないことを確認する。

## 2. 検証

リポジトリ直下から Node.js 22以上で実行する。追加の本番依存なし。

- node tools/test-stan-line.mjs
- PlaywrightとChromiumが利用可能なら node tools/test-stan-line.mjs --browser （インストール済みChromeを使うときは環境変数 STAN_BROWSER を chrome にする）

ローカル試験はLINE、Redis、LIFFの遷移を模擬する。Luaの実行、Redisの期限、LINEの認可、iOSのアプリ切替を証明しない。Previewで次を確認する。

- iPhone Safariで40問回答し、名前・年齢・同意を1回入力。ボタンからLINEを直接起動。確認完了後、元のタブに手動で戻ると自動で結果が出る。Android Chromeでも確認する。タブを閉じると入力が失われる場合がある。
- 既存友だち、未追加、追加スキップ、ブロック、解除、認可キャンセル、LINEが開かない場合を分ける。未確認の間は結果が出ず、ウェブログイン入力を要求しない。追加・解除後は必ず再確認する。
- 同意を外した状態、早く戻った場合、再読み込み、別タブ、別ブラウザ、期限切れ、通信失敗を確認する。LINE側の確認完了前に閉じた場合はLINEで再試行する。
- Previewで /api/diagnosis と既存のGoogle Sheetsへの診断送信がないことを確認。アクセストークン、Cookie、URL全文、回答、氏名を報告に含めない。
- APIの確認待ちは15分、成功後の引換は5分、元ブラウザのCookieで一度だけ。応答が消失した場合は再確認する。429は時間を置く。503は設定・Redis・LINE APIを確認する。生のリクエストや例外をログに出さない。

## 3. リリース判断

このPRは通常の結果表示導線を制御する。結果計算は引き続きクライアント側。本人同一性の証明や静的データの閲覧制限は対象外。Universal Linksの起動と元タブへの自動復帰は保証されない。

本番化には別途、本番用Redisと本番用の専用LIFF（Endpoint https://www.mobby.online/16stan/line/ ）を用意し、上記3変数をProductionに設定する必要がある。旧LIFFは旧ページ利用者のために残す。未設定でマージすると確認が503になり結果を表示できない。実機合格・管理者の明示承認まではマージも本番デプロイもしない。

参考 [LIFF初期化](https://developers.line.biz/ja/docs/liff/developing-liff-apps/) / [友だち確認](https://developers.line.biz/en/reference/line-login/#get-friendship-status) / [Upstash REST](https://upstash.com/docs/redis/features/restapi)
