import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property int month: 0
    property bool closed: false
    property string goalText
    property string reviewText
    signal cancelled()
    signal changed()

    function start(ym) {
        month = ym;
        show();
    }

    function show() {
        var m = Logic.monthView(month);
        bar.title = m.title;
        closed = m.closed;
        goalText = m.goal;
        reviewText = m.review;
        goal.text = m.goal;
        review.text = m.review;
        reviewShown.text = m.review;
        facts.fill(m.facts);
        pillars.fill(m.pillars);
    }

    titleBar: TitleBar {
        id: bar
        dismissAction: ActionItem {
            title: "Zurück"
            onTriggered: page.cancelled()
        }
        acceptAction: ActionItem {
            title: page.closed ? "Wieder öffnen" : "Abschließen"
            onTriggered: {
                if (page.closed) {
                    Logic.reopenMonth(page.month);
                } else {
                    Logic.closeMonth(page.month, page.goalText, page.reviewText);
                }
                page.changed();
            }
        }
    }

    ScrollView {
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            topPadding: ui.du(2)
            bottomPadding: ui.du(3)

            RowList { id: facts }
            SectionTitle { title: "Wofür ging das Geld?" }
            RowList { id: pillars }
            Container {
                visible: !page.closed
                horizontalAlignment: HorizontalAlignment.Fill
                topMargin: ui.du(2)
                Label { textStyle.fontSize: FontSize.Medium; text: "Sparziel" }
                TextField {
                    id: goal
                    textStyle.fontSize: FontSize.Medium
                    input.submitKey: SubmitKey.Done
                    onTextChanging: page.goalText = text
                }
                Label { textStyle.fontSize: FontSize.Medium; text: "Rückblick" }
                TextField {
                    id: review
                    textStyle.fontSize: FontSize.Medium
                    hintText: "Was lief gut, was änderst du?"
                    input.submitKey: SubmitKey.Done
                    onTextChanging: page.reviewText = text
                }
                Label {
                    multiline: true
                    text: "Nach dem Abschluss sind die Buchungen des Monats gesperrt. Du kannst ihn wieder öffnen."
                    textStyle.fontSize: FontSize.Small
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
            }
            Label {
                id: reviewShown
                textStyle.fontSize: FontSize.Medium
                visible: page.closed && text != ""
                multiline: true
            }
        }
    }
}
