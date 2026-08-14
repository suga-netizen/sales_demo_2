/*
 * GrowthPoint デモモック - アンケート全体結果データ（画面13）
 * 本番: Areas/Company/Views/ContentResult/Survey.cshtml
 *       Services/DeliveryGroupService.cs BuildDeliveryContentResultSurvey...
 *
 * 本番の構造をそのまま写している:
 *   MainQuestions（大問）─ SubQuestions（質問）
 *   質問は QuestionType を持ち、種別ごとにグラフの形が変わる。
 *     ChoiceSingle / ChoiceMultiple … bar-vertical（縦棒）
 *     TrueFalse                     … doughnut（中央に「○ 回答率」）
 *     FreeText                      … グラフなし。回答/回答者のテーブル
 *
 * 対象は配信グループ9001「情報セキュリティ基礎研修2026【全社】」の
 * コンテンツ1004「研修後アンケート」。
 * management-data.js の MEMBER_PLAN で 1004 が completed のユーザーは13名
 * （userId: 2,3,4,5,7,9,10,11,13,14,16,17,19）なので、回答数も13で揃えている。
 */
(function () {
  "use strict";

  window.DEMO_DATA = window.DEMO_DATA || {};

  // 本番 GetQuestionTypeLabel() と同じ対応表
  var QUESTION_TYPE_LABEL = {
    ChoiceSingle: "単一選択",
    ChoiceMultiple: "複数選択",
    TrueFalse: "○×形式",
    Order: "並び替え",
    Word: "単語記述",
    Pair: "組み合わせ",
    FreeText: "自由記述",
    FreeText_AI: "自由記述(AI)"
  };

  window.DEMO_DATA.surveyResults = {
    1004: {
      sectionId: 1004,
      deliveryGroupId: 9001,
      isAnonymous: false,
      mainQuestions: [
        {
          text: "研修全体について",
          subQuestions: [
            {
              type: "ChoiceSingle",
              text: "研修全体の満足度を教えてください。",
              isRequired: true,
              choices: [
                { label: "非常に満足", count: 4 },
                { label: "満足", count: 6 },
                { label: "どちらともいえない", count: 2 },
                { label: "やや不満", count: 1 },
                { label: "不満", count: 0 }
              ]
            },
            {
              type: "ChoiceSingle",
              text: "研修内容の難易度はいかがでしたか。",
              isRequired: true,
              choices: [
                { label: "難しかった", count: 2 },
                { label: "ちょうどよかった", count: 9 },
                { label: "やさしかった", count: 2 }
              ]
            }
          ]
        },
        {
          text: "研修内容について",
          subQuestions: [
            {
              type: "ChoiceMultiple",
              text: "特に役立った内容をお選びください。（複数回答可）",
              isRequired: false,
              choices: [
                { label: "標的型メール攻撃の見分け方", count: 10 },
                { label: "インシデント発生時の初動対応", count: 9 },
                { label: "パスワード管理の実践", count: 8 },
                { label: "個人情報の取り扱いルール", count: 6 },
                { label: "社外持ち出し・在宅勤務時の注意点", count: 4 }
              ]
            },
            {
              type: "TrueFalse",
              text: "研修で学んだ内容は、ご自身の業務に関係があると感じましたか。",
              isRequired: true,
              trueCount: 11,
              falseCount: 2
            }
          ]
        },
        {
          text: "今後について",
          subQuestions: [
            {
              type: "ChoiceSingle",
              text: "学んだ内容を、今後の業務で活用できそうですか。",
              isRequired: true,
              choices: [
                { label: "そう思う", count: 6 },
                { label: "ややそう思う", count: 5 },
                { label: "あまりそう思わない", count: 2 },
                { label: "そう思わない", count: 0 }
              ]
            },
            {
              type: "FreeText",
              text: "研修のご感想・今後取り上げてほしいテーマがあればご記入ください。",
              isRequired: false,
              answers: [
                { userId: 2, text: "実際に社内で起きたインシデントを題材にしたケースが具体的で、自部門でもすぐに共有できました。" },
                { userId: 4, text: "開発部の立場だと、ソースコードや検証環境の扱いについてもう少し踏み込んだ内容があると嬉しいです。" },
                { userId: 7, text: "動画が10分程度に区切られていたので、業務の合間に無理なく進められました。" },
                { userId: 9, text: "顧客情報を扱う部署なので、個人情報の取り扱いパートをもう一段詳しくお願いしたいです。" },
                { userId: 11, text: "テストの解説が丁寧で、間違えた箇所の理解につながりました。" },
                { userId: 14, text: "在宅勤務時のルールについて、次回は具体的なNG例を増やしてほしいです。" },
                { userId: 17, text: "集合研修のグループワークで他部門の考え方を知れたのが一番の収穫でした。" },
                { userId: 19, text: "全体的にわかりやすかったです。年1回ではなく半期ごとの実施でもよいと思いました。" }
              ]
            }
          ]
        }
      ]
    }
  };

  // 本番のViewModel（DeliveryContentResultSurveyViewModel）相当を組み立てて返す。
  // グラフ用の値も、本番と同じ chartType / labels / values の形で持たせる。
  function getSurveyResult(sectionId) {
    var raw = window.DEMO_DATA.surveyResults[sectionId];
    if (!raw) return null;

    var members = window.DEMO_DATA.deliveryGroupMembers[raw.deliveryGroupId] || [];
    var targetUserCount = members.length;
    var answeredUserCount = members.filter(function (m) {
      var s = m.sections[sectionId];
      return s && s.status === "completed";
    }).length;

    var meta = window.DEMO_DATA.deliveryGroupSectionMeta[sectionId] || {};
    var group = window.DEMO_DATA.findDeliveryGroup(raw.deliveryGroupId);

    var mainQuestions = raw.mainQuestions.map(function (main, mainIndex) {
      var subQuestions = main.subQuestions.map(function (q, subIndex) {
        var view = {
          subQuestionNo: subIndex + 1,
          questionType: q.type,
          questionTypeLabel: QUESTION_TYPE_LABEL[q.type] || q.type,
          text: q.text,
          isRequired: !!q.isRequired,
          choiceStats: [],
          freeTextAnswers: [],
          chartType: null,
          chartLabels: null,
          chartValues: null,
          chartCenterLabel: null,
          chartCenterValue: null
        };

        if (q.type === "ChoiceSingle" || q.type === "ChoiceMultiple") {
          view.choiceStats = q.choices.map(function (c) {
            return { label: c.label, selectedCount: c.count };
          });
          view.chartType = "bar-vertical";
          view.chartLabels = q.choices.map(function (c) { return c.label; });
          view.chartValues = q.choices.map(function (c) { return c.count; });
        } else if (q.type === "TrueFalse") {
          view.choiceStats = [
            { label: "○", selectedCount: q.trueCount },
            { label: "×", selectedCount: q.falseCount }
          ];
          var answered = q.trueCount + q.falseCount;
          var truePercent = answered > 0 ? Math.round((q.trueCount / answered) * 1000) / 10 : 0;
          view.chartType = "doughnut";
          view.chartLabels = ["○", "×"];
          view.chartValues = [q.trueCount, q.falseCount];
          view.chartCenterLabel = "○ 回答率";
          view.chartCenterValue = answered > 0 ? truePercent + "%" : "-%";
        } else if (q.type === "FreeText" || q.type === "FreeText_AI") {
          view.freeTextAnswers = q.answers.map(function (a) {
            var user = window.DEMO_DATA.findUser(a.userId);
            return {
              answerText: a.text,
              userName: raw.isAnonymous ? "（匿名）" : (user ? user.name : "-"),
              isAnonymous: raw.isAnonymous
            };
          });
        }

        return view;
      });

      return {
        mainQuestionNo: mainIndex + 1,
        mainQuestionText: main.text,
        subQuestions: subQuestions
      };
    });

    return {
      sectionId: sectionId,
      deliveryGroupId: raw.deliveryGroupId,
      sectionName: meta.name || "",
      dueDate: meta.dueDate || null,
      deliveryGroupName: group ? group.name : "",
      answeredUserCount: answeredUserCount,
      targetUserCount: targetUserCount,
      mainQuestions: mainQuestions
    };
  }
  window.DEMO_DATA.getSurveyResult = getSurveyResult;

  // その sectionId にアンケート結果があるか（受講状況画面のボタン表示判定用）
  window.DEMO_DATA.hasSurveyResult = function (sectionId) {
    return !!window.DEMO_DATA.surveyResults[sectionId];
  };
})();
