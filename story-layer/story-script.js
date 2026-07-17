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
 * 【将来の追加候補】「結果が勝手に集まっている」（コンテンツ受講状況の
 * テスト結果・アンケート結果画面）は、第1段階のモックで別画面としては
 * 作っていません（content-status-detail に統合済み）。もし将来
 * ContentResult/Test 相当の専用画面を追加した場合は、act3-status-delayed の
 * 後ろに関連ビートを差し込む想定です。
 * ============================================================
 */
(function () {
  "use strict";

  var acts = [
    { id: "act0", label: "導入" },
    { id: "act1", label: "第1幕　社員には、こう届きます" },
    { id: "act2", label: "第2幕　人事の操作は、これだけです" },
    { id: "act3", label: "第3幕　研修が、会社に残ります" },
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
        "架空の会社「株式会社フォレストブリッジ」の画面です",
        "研修を1本、実施し終えた状態のデータが入っています",
        "実在する企業のデータではありません",
        "実際の画面と同じ構成で、操作しながらご覧いただけます"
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
        "社員には、こう届きます　… 研修を受ける社員側の画面",
        "人事の操作は、これだけです　… 研修を届ける側の画面",
        "研修が、会社に残ります　… 実施したあとに見えるもの"
      ],
      footnote: "所要時間：15分ほどです",
      advanceOn: "next-button"
    },

    // ============================================================ 第1幕　社員には、こう届きます
    {
      id: "slide-act1-open",
      actId: "act1",
      screen: "__slide__",
      slideType: "act-open",
      actNumber: 1,
      title: "社員には、こう届きます",
      body: "まずは、実際に研修を受ける社員側の画面からご覧ください。",
      advanceOn: "next-button"
    },
    {
      id: "act1-top-overview",
      actId: "act1",
      screen: "learning-top",
      highlightDemoId: null,
      seeing: "学習する（社員＝受講者の画面）",
      bullets: [
        "ここからは、実際に研修を受ける社員側の画面です",
        "社員は、学習に関することをすべてこの画面で確認します",
        "上から順に、①教育担当者からのお知らせ ②これまでの学習の記録 ③いま受けている研修 の3つが並びます",
        "社員がやることは、この画面を開いて上から進めるだけです"
      ],
      faq: [
        { q: "ITに詳しくない社員でも使えますか？", a: "受講者の操作は、届いたメールのリンクを開いて、上から順に進めるだけです。" }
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
        "一番上は、教育担当者からのお知らせです",
        "例：「【必須】情報セキュリティ基礎研修2026 受講のお願い」といったご案内が届きます",
        "同じ内容がメールにも届くので、見落としがありません"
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
        "これまでの学習の積み重ねが、数字で表示されます",
        "学習時間・修了したコース数・獲得した学習ワードの3つです",
        "「あなたの学習履歴」から、さらに詳しく振り返れます"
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
        "研修を受けた記録が、本人の中に積み上がっていきます"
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
        "どの分野を、どのくらい学んできたかがカテゴリ別にわかります",
        "カテゴリは、シンキング・マネジメント・テクノロジーなど8種類です",
        "これまでの合計学習時間も、ひと目でわかります"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act1-history-courses",
      actId: "act1",
      screen: "learning-history",
      highlightDemoId: "learning-history-completed-courses",
      seeing: "あなたの学習履歴",
      bullets: [
        "修了したコースの数と、直近に終えたコースが表示されます",
        "「学習コース一覧」を開くと、過去に受けた研修・テスト・配布された資料まで遡って振り返れます",
        "「あの研修で何を配られたか」を、本人がいつでも確認できます",
        "学んだ内容は「学習ワード」としても記録されます（※現時点では弊社提供の研修のみ対応）"
      ],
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
        "いま受けるべき研修が、ここに表示されます",
        "配信されると自動で表示されるので、社員が探す必要はありません"
      ],
      advanceOn: "click-highlight"
    },
    {
      id: "act1-course-overview",
      actId: "act1",
      screen: "course-detail",
      highlightDemoId: null,
      seeing: "学習中のコース詳細（社員が研修を進める画面）",
      bullets: [
        "社員が実際に研修を進める画面です",
        "1つの研修に必要なものが、すべてこの1画面にまとまります",
        "上から順に進めるだけで、受講が完了します"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act1-course-flow",
      actId: "act1",
      screen: "course-detail",
      highlightDemoId: "course-detail-contents",
      seeing: "学習中のコース詳細",
      bullets: [
        "事前課題の動画・テスト、当日の集合研修、その後のアンケートが、順番に並びます",
        "研修の「前・当日・後」が、ひとつながりで届きます",
        "バラバラのメールやファイルを探す必要がありません"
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
        "「事前課題をやっていない人がいる」が、起きにくくなります"
      ],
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
      title: "人事の操作は、これだけです",
      body: "いま社員に届いていた画面を、人事はどう用意したのか。裏側の操作をご覧ください。",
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
      faq: [
        { q: "コースを一から作らないといけないのですか？", a: "弊社の研修をご利用の場合は不要です。マーケットから選ぶだけで、「配信計画を設定する」から始められます。" }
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
        "今日は、弊社の研修を社員に配信する流れをご覧いただきます",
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
        "「2026年度　3年目社員」のように、誰に届けるかのまとまりです"
      ],
      advanceOn: "next-button"
    },
    {
      id: "act2-step2-overview",
      actId: "act2",
      screen: "studyplan-step2",
      highlightDemoId: "step2-open-modal",
      seeing: "配信計画を作成 STEP2（コース登録）",
      bullets: [
        "STEP2では、配るコースを選びます",
        "「コースを追加」から、選べるコースの一覧が開きます"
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
        "「マーケット」が弊社提供の研修、「インハウス（自社コース）」が御社で作ったコースです",
        "弊社の研修をご利用の場合は、マーケットから選ぶだけです",
        "チェックを入れて「選択する」を押せば登録完了です"
      ],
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
        "動画やテストには、いつまでに受けてほしいかの期日を設定します",
        "期日を過ぎてもまだ終わっていない方には、前日までに自動でリマインドが届きます",
        "案内メールもリマインドも、手作業では発生しません"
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
        { q: "社員の登録は大変ですか？", a: "最初に一度、Excelファイルで一括登録できます。必須項目は姓・名・メールアドレスの3つだけです。部門や入社年月などは後から追加もできます。" }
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
        "「2026年度の3年目社員」のような対象も、その場で抽出できます",
        "一括操作で、まとめて選択できます",
        "Excelで名簿を作り、転記する作業がなくなります"
      ],
      advanceOn: "next-button"
    },

    // ============================================================ 第3幕　研修が、会社に残ります
    {
      id: "slide-act3-open",
      actId: "act3",
      screen: "__slide__",
      slideType: "act-open",
      actNumber: 3,
      title: "研修が、会社に残ります",
      body: "配信したあと、何が見えるようになるのかをご覧ください。",
      advanceOn: "next-button"
    },
    {
      id: "act3-top-overview",
      actId: "act3",
      screen: "delivery-history-top",
      highlightDemoId: null,
      seeing: "配信を管理する（人事・教育担当者の画面）",
      bullets: [
        "配信したあとは、この画面がすべてです",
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
        "受講者本人の操作は不要なので、なりすまし出席の心配もありません"
      ],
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
        "アンケートも同じで、集計作業は発生しません"
      ],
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
    {
      id: "act3-org-overview",
      actId: "act3",
      screen: "org-learning-history",
      highlightDemoId: null,
      seeing: "組織の学習履歴（人事・上司が見る画面）",
      bullets: [
        "会社全体や、部門ごとの学習状況が見える画面です",
        "組織として、どのような学習をどのくらいしてきたかの記録が残ります"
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
        "GPを使うと、誰が何をどれだけ学んだかが会社に残り、次の教育計画を立てる材料になります",
        "学んだ内容は「学習ワード」としても記録されます（※現時点では弊社提供の研修のみ対応）"
      ],
      advanceOn: "next-button"
    },

    // ============================================================ クロージング
    {
      id: "closing",
      actId: "closing",
      screen: "__closing__",
      talk: "今日お見せしたのは架空の会社の画面です。次は御社の実際の研修で、この画面を一緒に作ってみませんか。弊社の担当者と30〜60分いただければ、御社の運用イメージまで具体化できます。",
      closingQuestions: [
        { id: "q1", label: "研修の「前・当日・後」で一番困っているのはどれですか？" },
        { id: "q2", label: "年間の研修は何本くらいですか？" },
        { id: "q3", label: "社内でご検討いただく場合、どなたを交えて進めるのが良さそうですか？" }
      ]
    }
  ];

  window.STORY_SCRIPT = {
    meta: {
      title: "GrowthPoint 商談デモ台本",
      estimatedMinutes: "15分ほど"
    },
    acts: acts,
    steps: steps
  };
})();
