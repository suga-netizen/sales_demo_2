/*
 * GrowthPoint 商談デモ ストーリー台本（第2段階・全面改訂版）
 * ============================================================
 * 【このファイルだけを編集すれば商談の中身を変えられます】
 * エンジニア以外（CS担当）が触ることを想定しています。
 * 順序・文言・ヒアリング設問・FAQはすべてここに集約されています。
 *
 * 【重要】このパネルは「営業だけが見るカンペ」ではなく、
 * 「営業と顧客が一緒に見る説明」です。1画面共有で行うデモという前提のため、
 * 顧客が読んでも不自然でない言葉遣いで書いてください。
 * 営業向けの内部指示（dont等）は一切含めない設計です。
 *
 * 各ステップのフィールド:
 *   id               : ステップの一意なID
 *   actId            : 所属する「幕」のID（下の acts 配列に対応）
 *   screen           : 表示するGP画面のルート名。
 *                        "__slide__"   = story-layer専用の見出しスライド
 *                        "__closing__" = クロージング専用画面
 *   slideType        : screen が "__slide__" のときだけ使う
 *                        "notice" | "agenda" | "act-open"
 *   highlightDemoId  : ハイライトする要素の data-demo-id。null なら
 *                        ハイライトなし（画面全体を見せる解説のみのビート）
 *   highlightAttrs   : 同じ data-demo-id が複数存在する場合に、対象を
 *                        一意に絞り込むための追加属性（例: {"data-group-id":"9001"}）
 *   seeing           : 【今ご覧いただいている画面】
 *   bullets          : 【この画面でできること】（3〜5個の短い箇条書き）
 *   terms            : 【GrowthPointの言葉】として右側に出す用語名の配列。
 *                        定義本体は story-layer/glossary.js にある。
 *                        その画面で初めて出てくる言葉だけを1〜2個入れるのがコツ
 *                        （毎ステップ出すとパネルが読みにくくなる）
 *   ask              : 【お伺いしたいこと】。無ければ null
 *   faq              : [{q, a}]。ハブ画面など一部のビートにのみ設定
 *   advanceOn        : "click-highlight" | "next-button"
 *                        → ヒントの見せ方だけを左右する。進行はどちらでも
 *                          パネルの「次へ」で必ず可能（迷子防止を最優先）
 *   presetState      : { sessionStorageキー: 値 }。このビートに入る前に必ず
 *                        適用する（どの経路で来ても同じ内容を表示するため）
 *   requiresClickFirst: 開いておくべきモーダルの「開くボタン」のdata-demo-id。
 *                        ハイライト直前に毎回クリックし直す（安全・冪等）
 *
 * 【第3段階で追加したもの】
 *   ・第3幕の後半に「アンケート全体結果」のパート（survey-result画面）
 *   ・第3幕のあとに「補足　ユーザーの登録方法について」の章（user-list / user-add画面）
 *   ・各ステップの terms（GPならではの言葉の定義／glossary.js）
 *
 * 【画面は本番ビューの写経です】
 * 追加した3画面は、本番の以下のビューをそのまま写しています。
 * 台本の文言を書き換えるときも、画面に無いものを説明しないでください。
 *   user-list     … Areas/Company/Views/Master/User/List.cshtml
 *   user-add      … Areas/Company/Views/Master/User/Add.cshtml
 *   survey-result … Areas/Company/Views/ContentResult/Survey.cshtml
 * ============================================================
 */
(function () {
  "use strict";

  var acts = [
    { id: "act0", label: "導入" },
    { id: "act1", label: "第1幕　社員にはこう届きます" },
    { id: "act2", label: "第2幕　人事の操作はこれだけです" },
    { id: "act3", label: "第3幕　研修履歴が会社に残ります" },
    { id: "act4", label: "補足　ユーザーの登録方法について" },
    { id: "closing", label: "次のステップ" }
  ];

  var steps = [
    // ============================================================ 第0部：冒頭スライド
    {
      id: "slide-demo-notice",
      actId: "act0",
      screen: "__slide__",
      slideType: "notice",
      title: "これは、GrowthPointのデモ画面です",
      bullets: [
        "架空の会社の画面です",
        "研修を1本、実施し終えた状態のデータが入っています",
        "実際のサービスと同じ画面構成を、操作しながらご覧いただけます"
      ],
      advanceOn: "next-button"
    },
    {
      id: "slide-agenda",
      actId: "act0",
      screen: "__slide__",
      slideType: "agenda",
      title: "今日ご覧いただく流れ",
      bullets: [
        "社員にはこう届きます　… 研修を受ける社員側の画面",
        "人事の操作はこれだけです　… 研修を届ける側の画面",
        "研修履歴が会社に残ります　… 受講状況・テスト・アンケートを振り返る画面",
        "（補足）ユーザーの登録方法について　… 社員をGrowthPointに登録する画面"
      ],
      footnote: "所要時間：約20分",
      advanceOn: "next-button"
    },

    // ============================================================ 第1幕　社員には、こう届きます
    {
      id: "slide-act1-open",
      actId: "act1",
      screen: "__slide__",
      slideType: "act-open",
      actNumber: 1,
      title: "社員にはこう届きます",
      body: "まずは、実際に研修を受ける社員側の画面をご紹介します。",
      advanceOn: "next-button"
    },
    {
      id: "act1-top-overview",
      actId: "act1",
      screen: "learning-top",
      highlightDemoId: null,
      seeing: "学習する（社員＝受講者の画面）",
      bullets: [
        "これが、実際に研修を受ける社員側の画面です",
        "社員は、学習に関することをすべてこの画面のみで確認できます",
        "上から順に、①教育担当者からのお知らせ ②これまでの学習の記録 ③いま受けている研修 が並んでいます",
        "この画面を開いて上から順にやることを進めるだけで、学習が進みます"
      ],
      faq: [
        { q: "ITに詳しくない社員でも使えますか？", a: "届いたメールのリンクを開いて、上から順に課題を進めるだけの簡単な操作なので問題ありません。" }
      ],
      advanceOn: "next-button"
    },
    {
      id: "act1-top-message",
      actId: "act1",
      screen: "learning-top",
      highlightDemoId: "learning-top-unread-messages",
      seeing: "学習する（社員＝受講者の画面）",
      bullets: [
        "一番上には、教育担当者からのお知らせが表示されます",
        "例：「【必須】情報セキュリティ基礎研修20XX 受講のお願い」",
        "メッセージ受信通知がメールにも届くので、見落としがありません"
      ],
      ask: null,
      advanceOn: "next-button"
    },
    {
      id: "act1-top-highlight",
      actId: "act1",
      screen: "learning-top",
      highlightDemoId: "learning-top-highlight",
      seeing: "学習する（社員＝受講者の画面）",
      bullets: [
        "これまでの学習の積み重ねを、数字で振り返ることができます",
        "学習時間・終了したコース数・獲得した学習ワードの3つで構成されています",
        "「あなたの学習履歴」から、詳細な内容が振り返れます"
      ],
      advanceOn: "click-highlight"
    },
    {
      id: "act1-history-overview",
      actId: "act1",
      screen: "learning-history",
      highlightDemoId: null,
      seeing: "あなたの学習履歴（社員本人が見る画面）",
      bullets: [
        "社員本人が、これまで何を学んできたかを振り返る画面です",
        "学習時間・終了コース・獲得学習ワードの3つで構成されています",
        "研修を受けた記録が、このページに積み上がっていきます"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act1-history-hours",
      actId: "act1",
      screen: "learning-history",
      highlightDemoId: "learning-history-study-hours",
      seeing: "あなたの学習履歴",
      bullets: [
        "これまでの学習量が、分野カテゴリ別にわかります",
        "カテゴリには、シンキング・マネジメント・テクノロジーなどの8種類があります",
        "これまでの合計学習時間も、ひと目でわかります"
      ],
      terms: ["カテゴリ"],
      advanceOn: "next-button"
    },
    {
      id: "act1-history-courses",
      actId: "act1",
      screen: "learning-history",
      highlightDemoId: "learning-history-completed-courses",
      seeing: "あなたの学習履歴",
      bullets: [
        "終了したコースの数と、直近に終えたコースが表示されます",
        "「学習コース一覧」を開くと、過去に受けた研修・テスト・配布された資料まで遡って振り返れます",
        "「あの研修で何を配られたか」を、本人がいつでも確認できます",
        "学んだ内容は「学習ワード」としても記録されます（※現時点ではIEC提供の研修のみ対応）"
      ],
      terms: ["学習ワード"],
      advanceOn: "next-button"
    },
    {
      id: "act1-top-course",
      actId: "act1",
      screen: "learning-top",
      highlightDemoId: "learning-top-course-list",
      seeing: "学習する（社員＝受講者の画面）",
      bullets: [
        "トップに戻ります。3つ目が「学習中のコース」です",
        "いま受けている研修が、ここに表示されます",
        "研修が配信されると自動で表示されるので、社員が自分で設定する必要はありません"
      ],
      terms: ["コース", "配信"],
      advanceOn: "click-highlight"
    },
    {
      id: "act1-course-overview",
      actId: "act1",
      screen: "course-detail",
      highlightDemoId: null,
      seeing: "学習中のコース詳細（社員が研修を進める画面）",
      bullets: [
        "社員が実際に学習を進める画面です",
        "1つの研修・コースに含まれる課題が、この1画面にすべてまとまります",
        "上から順に進めるだけで、受講が完了します"
      ],
      terms: ["コンテンツ"],
      advanceOn: "next-button"
    },
    {
      id: "act1-course-flow",
      actId: "act1",
      screen: "course-detail",
      highlightDemoId: "course-detail-contents",
      seeing: "学習中のコース詳細",
      bullets: [
        "事前課題の動画・テスト、当日の集合研修の概要、その後のアンケートなどが、順番に並びます",
        "「研修前」「当日」「研修後」が、ひとつながりで届きます",
        "メールやファイルでバラバラの情報を探す必要がありません"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act1-course-order",
      actId: "act1",
      screen: "course-detail",
      highlightDemoId: "course-detail-section-card-6003",
      seeing: "学習中のコース詳細",
      bullets: [
        "前のコンテンツが終わっていないと、次に進めません",
        "期限を過ぎると赤く表示され、本人に自動で通知が届きます",
        "「事前課題をやっていない人がそのままになる」ことが、起きにくくなります"
      ],
      terms: ["期日"],
      ask: "今、事前課題の催促はどなたがされていますか？",
      advanceOn: "next-button"
    },

    // ============================================================ 第2幕　人事の操作は、これだけです
    {
      id: "slide-act2-open",
      actId: "act2",
      screen: "__slide__",
      slideType: "act-open",
      actNumber: 2,
      title: "人事の操作はこれだけです",
      body: "いま社員に届いていた画面を、人事（教育担当者）はどう用意したのか。裏側の操作をご覧ください。",
      advanceOn: "next-button"
    },
    {
      id: "act2-top-overview",
      actId: "act2",
      screen: "delivery-list",
      highlightDemoId: null,
      seeing: "教育計画を立てる（人事・教育担当者の画面）",
      bullets: [
        "ここからは、研修を届ける人事・教育担当者側の画面です",
        "研修を社員に届ける準備は、すべてこの画面から始まります",
        "「マーケットからコースを探す」「コースやコンテンツを作る」「配信計画を設定する」の3つの入口があります",
        "下には、これまでに作った配信計画の一覧が並びます"
      ],
      terms: ["配信"],
      faq: [
        { q: "コースを一から作らないといけないのですか？", a: "IECの研修をご利用の場合は不要です。マーケットから選ぶだけで、「配信計画を設定する」から始められます。" }
      ],
      advanceOn: "next-button"
    },
    {
      id: "act2-top-enter",
      actId: "act2",
      screen: "delivery-list",
      highlightDemoId: "delivery-list-action-plan",
      seeing: "教育計画を立てる",
      bullets: [
        "今日は、IECの研修を社員に配信する流れをご覧いただきます",
        "「配信計画を設定する」から始めます"
      ],
      advanceOn: "click-highlight"
    },
    {
      id: "act2-step1",
      actId: "act2",
      screen: "studyplan-step1",
      highlightDemoId: null,
      seeing: "配信計画を作成 STEP1（基本情報）",
      bullets: [
        "配信の準備は、3つのステップで完了します",
        "STEP1では、配信グループの名前と説明を入力します",
        "配信グループとは「どの研修を・誰に届けるか」のひとまとまりのことです",
        "ここでは、いま画面に入っている「ハラスメント防止研修【計画中】」という名前で作っています",
        "「2026年度 3年目社員向け ハラスメント防止研修」のように、対象者がわかる名前をつける運用もできます"
      ],
      terms: ["配信グループ", "配信計画"],
      advanceOn: "next-button"
    },
    {
      id: "act2-step2-overview",
      actId: "act2",
      screen: "studyplan-step2",
      highlightDemoId: "step2-open-modal",
      seeing: "配信計画を作成 STEP2（コース登録）",
      bullets: [
        "STEP2では、配信するコースを選びます",
        "「コースを追加」から、選べるコースの一覧を開きます"
      ],
      advanceOn: "click-highlight"
    },
    {
      id: "act2-step2-modal",
      actId: "act2",
      screen: "studyplan-step2",
      highlightDemoId: "course-select-modal-list",
      requiresClickFirst: "step2-open-modal",
      seeing: "配信計画を作成 STEP2（コース選択モーダル）",
      bullets: [
        "「マーケット」が弊社提供の研修、「自社コース」が御社で作ったコースです",
        "弊社の研修をご利用の場合は、マーケットから選ぶだけです",
        "チェックを入れて「選択する」を押せば登録完了です"
      ],
      terms: ["マーケット", "自社コース"],
      advanceOn: "next-button"
    },
    {
      id: "act2-step3-overview",
      actId: "act2",
      screen: "studyplan-step3",
      highlightDemoId: null,
      seeing: "配信計画を作成 STEP3（配信設定）",
      bullets: [
        "STEP3では、選んだコースの中身ごとに、期日や当日の詳細を設定します",
        "ここまでの3ステップで、配信の準備は完了です"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act2-step3-remind",
      actId: "act2",
      screen: "studyplan-step3",
      highlightDemoId: "step3-section-1005",
      seeing: "配信計画を作成 STEP3（配信設定）",
      bullets: [
        "動画やテストには、期日を設定することができます",
        "期日を過ぎてもまだ終わっていない方には、自動でリマインドが届きます",
        "案内メールやリマインドを、手作業送る必要はなくなります"
      ],
      ask: "今、研修1本あたりの案内メールや出欠の取りまとめに、どのくらい時間がかかっていますか？",
      advanceOn: "next-button"
    },
    {
      id: "act2-step3-training",
      actId: "act2",
      screen: "studyplan-step3",
      highlightDemoId: "step3-section-1007",
      seeing: "配信計画を作成 STEP3（配信設定）",
      bullets: [
        "集合研修は、実施日・時間・会場・講師をここで設定します",
        "オンラインの場合は、参加URLも設定できます",
        "ここで入力した内容が、そのまま社員の画面に表示されます"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act2-member-overview",
      actId: "act2",
      screen: "member-setting",
      highlightDemoId: null,
      seeing: "配信対象ユーザーを設定",
      bullets: [
        "最後に、誰に届けるかを選びます",
        "登録済みの社員から選ぶだけで、名簿を作り直す必要はありません"
      ],
      faq: [
        { q: "社員の登録は大変ですか？", a: "Excelファイルで一括登録できます。最後に補足のパートで、実際の画面をご覧いただきます。" }
      ],
      advanceOn: "next-button"
    },
    {
      id: "act2-member-select",
      actId: "act2",
      screen: "member-setting",
      highlightDemoId: "member-setting-search-dept",
      requiresClickFirst: "member-setting-open-modal",
      seeing: "配信対象ユーザーを設定（ユーザー選択モーダル）",
      bullets: [
        "部門や入社年月で絞り込めます",
        "「20XX年度の3年目社員」のような対象も、その場で抽出できます",
        "一括操作で、まとめて選択できます",
        "Excelで名簿を作り、転記する作業がなくなります"
      ],
      advanceOn: "next-button"
    },

    // ============================================================ 第3幕　研修履歴が、会社に残ります
    {
      id: "slide-act3-open",
      actId: "act3",
      screen: "__slide__",
      slideType: "act-open",
      actNumber: 3,
      title: "研修履歴が会社に残ります",
      body: "配信したあと、受講の履歴をどうやって見るのかをご案内します。",
      advanceOn: "next-button"
    },
    {
      id: "act3-top-overview",
      actId: "act3",
      screen: "delivery-history-top",
      highlightDemoId: null,
      seeing: "配信を管理する（人事・教育担当者の画面）",
      bullets: [
        "配信後の管理は、すべてこの画面で行えます",
        "直近の研修予定と、配信したコースの進捗を、ここで管理します"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act3-top-schedule",
      actId: "act3",
      screen: "delivery-history-top",
      highlightDemoId: "delivery-history-top-seminar-schedule",
      seeing: "配信を管理する",
      bullets: [
        "直近1ヶ月の研修予定が、日程順に並びます",
        "研修名・日時・受講人数がひと目でわかります",
        "「出欠管理」から、当日の出欠をまとめて登録できます",
        "受講者本人は出欠の操作ができないので、なりすまし出席の心配もありません"
      ],
      terms: ["出欠管理"],
      advanceOn: "next-button"
    },
    {
      id: "act3-top-row",
      actId: "act3",
      screen: "delivery-history-top",
      highlightDemoId: "delivery-history-top-group-row",
      highlightAttrs: { "data-group-id": "9001" },
      seeing: "配信を管理する",
      bullets: [
        "配信したグループをクリックすると、詳細が見られます"
      ],
      advanceOn: "click-highlight"
    },
    {
      id: "act3-detail-overview",
      actId: "act3",
      screen: "delivery-history-detail",
      highlightDemoId: null,
      presetState: { gpmock_delivery_group_id: "9001" },
      seeing: "配信グループ詳細",
      bullets: [
        "配信したコースと、その中身の一覧です",
        "コンテンツごとに、誰がどこまで進んでいるかを確認できます"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act3-detail-action",
      actId: "act3",
      screen: "delivery-history-detail",
      highlightDemoId: "delivery-history-detail-section-action",
      highlightAttrs: { "data-section-id": "1002" },
      seeing: "配信グループ詳細",
      bullets: [
        "コンテンツごとの詳細も、ワンクリックで開けます"
      ],
      advanceOn: "click-highlight"
    },
    {
      id: "act3-status-overview",
      actId: "act3",
      screen: "content-status-detail",
      highlightDemoId: null,
      presetState: { gpmock_delivery_group_id: "9001", gpmock_content_status_section_id: "1002" },
      seeing: "コンテンツ受講状況",
      bullets: [
        "1つのコンテンツを、誰がどこまで受けたかがわかる画面です"
      ],
      terms: ["受講状況"],
      advanceOn: "next-button"
    },
    {
      id: "act3-status-ring",
      actId: "act3",
      screen: "content-status-detail",
      highlightDemoId: "content-status-detail-ring",
      seeing: "コンテンツ受講状況",
      bullets: [
        "終了・受講中・未着手の割合が、ひと目でわかります",
        "テストは自動で採点され、平均点も表示されます",
        "アンケートも同様で、集計作業は発生しません"
      ],
      terms: ["テスト"],
      advanceOn: "next-button"
    },
    {
      id: "act3-status-delayed",
      actId: "act3",
      screen: "content-status-detail",
      highlightDemoId: "content-status-detail-only-delayed",
      seeing: "コンテンツ受講状況",
      bullets: [
        "遅れている方だけを抽出して表示できます",
        "催促のために、名簿と突き合わせる作業がなくなります",
        "結果は一括ダウンロードできるので、報告資料もすぐに作れます"
      ],
      ask: "研修後の報告資料は、今どなたが作られていますか？",
      advanceOn: "next-button"
    },

    // ---------------- アンケート全体結果 ----------------
    {
      id: "act3-survey-entry",
      actId: "act3",
      screen: "content-status-detail",
      highlightDemoId: "content-status-detail-survey-result",
      presetState: { gpmock_delivery_group_id: "9001", gpmock_content_status_section_id: "1004" },
      seeing: "コンテンツ受講状況（研修後アンケート）",
      bullets: [
        "同じ見方で、研修後のアンケートも確認できます",
        "アンケートやテストは、受講状況とは別に「全体結果」の画面があります",
        "右上の「全体結果を見る」を開いてみます"
      ],
      terms: ["アンケート"],
      advanceOn: "click-highlight"
    },
    {
      id: "act3-survey-overview",
      actId: "act3",
      screen: "survey-result",
      highlightDemoId: null,
      presetState: { gpmock_survey_section_id: "1004" },
      seeing: "アンケート全体結果",
      bullets: [
        "回答は、社員が答えた時点で自動的に集計されています",
        "上に配信グループ・回答期限・回答者数がまとまっています",
        "その下に、設問ごとの結果が並びます",
        "集計のためにExcelを開いて数える作業は発生しません"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act3-survey-questions",
      actId: "act3",
      screen: "survey-result",
      highlightDemoId: "survey-result-question",
      highlightAttrs: { "data-question-key": "1-1" },
      seeing: "アンケート全体結果（設問ごとの結果）",
      bullets: [
        "選択式の設問は、選択肢ごとの人数とグラフが自動で出ます",
        "左に選択肢と人数、右にその分布のグラフが並びます",
        "設問の種類（単一選択・複数選択・○×形式など）に応じてグラフの形が変わります",
        "そのまま報告資料の材料として使えます"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act3-survey-truefalse",
      actId: "act3",
      screen: "survey-result",
      highlightDemoId: "survey-result-question",
      highlightAttrs: { "data-question-key": "2-2" },
      seeing: "アンケート全体結果（○×形式の設問）",
      bullets: [
        "○×形式の設問は、○と答えた方の割合が中央に表示されます",
        "「業務に関係があると感じたか」のような設問の結果が、ひと目でわかります"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act3-survey-free",
      actId: "act3",
      screen: "survey-result",
      highlightDemoId: "survey-result-question",
      highlightAttrs: { "data-question-key": "3-2" },
      seeing: "アンケート全体結果（記述式の回答）",
      bullets: [
        "自由記述の回答は、回答と回答者の一覧でそのまま読めます",
        "匿名アンケートに設定した場合は、回答者は「（匿名）」と表示されます",
        "「次はこのテーマを」といった声が、次の教育計画の材料になります"
      ],
      ask: "研修後のアンケートは、今どのように集めて集計されていますか？",
      advanceOn: "next-button"
    },

    {
      id: "act3-org-overview",
      actId: "act3",
      screen: "org-learning-history",
      highlightDemoId: null,
      seeing: "組織の学習履歴（人事・上司が見る画面）",
      bullets: [
        "会社全体や、部門ごとの学習状況が見える画面です",
        "組織として、どのような学習にどのくらい取り組んできたかの記録が残ります"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act3-org-ranking",
      actId: "act3",
      screen: "org-learning-history",
      highlightDemoId: "org-history-ranking-wrap",
      seeing: "組織の学習履歴",
      bullets: [
        "誰が、どれだけ学んでいるかがわかります",
        "上司は、自分の部門のメンバーの学習状況を確認できます",
        "部下が何を学んだかが見えるので、支援や評価がしやすくなります"
      ],
      faq: [
        {
          q: "上司はどこまで見られますか？",
          a: "上司が見られるのは、自分の部門と配下の部門の、学習時間や受講コースといった記録だけです。テストやアンケートの個別の回答内容までは表示されません。"
        }
      ],
      advanceOn: "next-button"
    },
    {
      id: "act3-org-donut",
      actId: "act3",
      screen: "org-learning-history",
      highlightDemoId: "org-history-donut",
      seeing: "組織の学習履歴",
      bullets: [
        "どの分野を、どれだけ学んでいるかが部門ごとにわかります",
        "GPを使うと、誰が何をどれだけ学んだかの記録が会社に残り、次の教育計画を立てる材料になります",
        "学んだ内容は「学習ワード」としても記録されます（※現時点では弊社提供の研修のみ対応）"
      ],
      advanceOn: "next-button"
    },

    // ============================================================ 補足　ユーザーの登録方法について
    {
      id: "slide-act4-open",
      actId: "act4",
      screen: "__slide__",
      slideType: "act-open",
      actNumber: "補足",
      title: "ユーザーの登録方法について",
      body: "ここまでが研修を届けるまでの一連の流れです。最後に、その前提となる「社員をGrowthPointに登録する方法」を補足でご紹介します。",
      advanceOn: "next-button"
    },
    {
      id: "act4-user-overview",
      actId: "act4",
      screen: "user-list",
      highlightDemoId: null,
      seeing: "ユーザー一覧（人事・教育担当者の画面）",
      bullets: [
        "GrowthPointに登録された社員の一覧です",
        "登録するのは最初の1回だけで、以降はこの名簿が残り続けます",
        "ここに登録された社員が、配信の対象者として選べるようになります",
        "登録方法は「1名ずつ」と「Excelで一括」の2通りです"
      ],
      terms: ["ユーザー"],
      faq: [
        { q: "全社員を登録しないと始められませんか？", a: "いいえ。まずは対象の研修を受ける方だけを登録して始めることもできます。後から追加登録もできます。" }
      ],
      advanceOn: "next-button"
    },
    {
      id: "act4-user-add-open",
      actId: "act4",
      screen: "user-list",
      highlightDemoId: "user-list-add",
      seeing: "ユーザー一覧",
      bullets: [
        "中途入社など、1名だけ増えたときは「ユーザー新規登録」から追加します",
        "開いてみます"
      ],
      advanceOn: "click-highlight"
    },
    {
      id: "act4-user-add-form",
      actId: "act4",
      screen: "user-add",
      highlightDemoId: "user-add-panel",
      seeing: "ユーザー新規登録",
      bullets: [
        "必須なのは、メールアドレス・姓・名の3つだけです",
        "ユーザーコード・性別・生年・入社年月日は、わかる範囲で入れておけば十分です",
        "所属部門を入れておくと、配信のときに部門で絞り込めるようになります",
        "「マスター管理」にチェックを入れると、この画面を操作できる管理者になります"
      ],
      terms: ["ユーザーコード"],
      advanceOn: "next-button"
    },
    {
      id: "act4-user-import-menu",
      actId: "act4",
      screen: "user-list",
      highlightDemoId: "user-list-import-toggle",
      seeing: "ユーザー一覧",
      bullets: [
        "人数が多いときは、Excelでまとめて登録します",
        "「一括登録・変更（Excel）」を開いてみます"
      ],
      advanceOn: "click-highlight"
    },
    {
      id: "act4-user-import-options",
      actId: "act4",
      screen: "user-list",
      highlightDemoId: "user-list-import-panel",
      requiresClickFirst: "user-list-import-toggle",
      requiresVisible: "user-list-import-panel",
      seeing: "ユーザー一覧（一括登録・変更メニュー）",
      bullets: [
        "「一覧ダウンロード」で、今登録されている社員の一覧をExcelで受け取れます",
        "そのExcelに新しい社員の行を足して、「アップロード（追加・更新）」で戻します",
        "同じ書式のまま追記するだけなので、専用の書き方を覚える必要はありません",
        "すでに登録済みの社員の情報を、まとめて更新することもできます"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act4-user-import-upload",
      actId: "act4",
      screen: "user-list",
      highlightDemoId: "user-list-import-upload",
      requiresClickFirst: "user-list-import-toggle",
      requiresVisible: "user-list-import-panel",
      seeing: "ユーザー一覧（一括登録・変更メニュー）",
      bullets: [
        "記入したExcelを「アップロード（追加・更新）」から取り込みます"
      ],
      advanceOn: "click-highlight"
    },
    {
      id: "act4-user-import-confirm",
      actId: "act4",
      screen: "user-list",
      highlightDemoId: "user-import-confirm-modal",
      requiresClickFirst: "user-list-import-upload",
      requiresVisible: "user-import-confirm-modal",
      seeing: "Excel取込の確認",
      bullets: [
        "選んだファイルを確認してから取り込みます",
        "「取込する」を押してみます"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act4-user-import-error",
      actId: "act4",
      screen: "user-list",
      highlightDemoId: "user-list-import-error",
      requiresClickFirst: "user-import-confirm",
      requiresVisible: "user-list-import-error",
      seeing: "ユーザー一覧（取込エラー）",
      bullets: [
        "Excelの中身に不備があると、このように何行目が悪いかが表示されます",
        "エラーが1件でもあると、1件も登録されません",
        "中途半端に一部だけ登録されてしまうことがない作りです",
        "Excelの該当行を直して、取り込み直します"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act4-user-import-retry",
      actId: "act4",
      screen: "user-list",
      highlightDemoId: "user-list-import-upload",
      requiresClickFirst: "user-list-import-toggle",
      requiresVisible: "user-list-import-panel",
      seeing: "ユーザー一覧（修正したファイルを取り込む）",
      bullets: [
        "エラーを直したExcelを、同じ手順で取り込み直します"
      ],
      advanceOn: "click-highlight"
    },
    {
      id: "act4-user-import-done",
      actId: "act4",
      screen: "user-list",
      highlightDemoId: "user-list-import-success",
      requiresClickFirst: "user-import-confirm",
      requiresVisible: "user-list-import-success",
      seeing: "ユーザー一覧（取込完了）",
      bullets: [
        "12名の登録が完了し、一覧に追加されました",
        "所要時間は、Excelを選んで確認して押すだけの数十秒です",
        "この社員たちが、そのまま配信の対象者として選べるようになります"
      ],
      ask: "今、社員の名簿はどのように管理されていますか？（Excel・人事システムなど）",
      advanceOn: "next-button"
    },

    // ============================================================ クロージング
    {
      id: "closing",
      actId: "closing",
      screen: "__closing__",
      talk: "今日お見せしたのは架空の会社の画面です。次は御社の実際の研修で、この画面を一緒に作ってみませんか。ご相談の時間を30〜60分いただければ、弊社担当者が、御社の運用イメージを具体化します。",
      closingQuestions: [
        { id: "q1", label: "研修の「前・当日・後」で一番手間がかかるのはどれですか？" },
        { id: "q2", label: "年間の研修は何本くらい実施していますか？" },
        { id: "q3", label: "社内でご検討いただく際、どなたを交えてご相談を進めるのが良さそうですか？" }
      ]
    }
  ];

  window.STORY_SCRIPT = {
    meta: {
      title: "GrowthPoint 商談デモ台本",
      estimatedMinutes: "20分ほど"
    },
    acts: acts,
    steps: steps
  };
})();
