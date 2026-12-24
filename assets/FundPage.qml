import bb.cascades 1.3
import "logic.js" as Logic

// How many months the emergency fund has to last.
Page {
    id: page
    property string monthsText
    property alias message: hint.text
    signal cancelled()
    signal changed()

    function start() {
        monthsText = Logic.percentText(Logic.state.cfg.ngMonths);
        count.text = monthsText;
        message = "";
    }

    function save() {
        finish(Logic.saveFundMonths(monthsText));
    }

    function finish(error) {
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    titleBar: TitleBar {
        title: "Notgroschen"
        dismissAction: ActionItem {
            title: "Abbrechen"
            onTriggered: page.cancelled()
        }
        acceptAction: ActionItem {
            title: "Speichern"
            onTriggered: page.save()
        }
    }

    ScrollView {
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            topPadding: ui.du(2)
            bottomPadding: ui.du(3)

            Label {
                id: hint
                textStyle.fontSize: FontSize.Large
                visible: text != ""
                multiline: true
                textStyle.color: Color.create(Logic.color("bad", device.dark))
            }
            SectionTitle { title: "Ziel in Monatsausgaben" }
            TextField {
                id: count
                hintText: "z. B. 3"
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: page.monthsText = text
            }
            Label {
                multiline: true
                text: "Eine Monatsausgabe ist dein Netto mal die Anteile von Fixkosten, Jahreskosten und Alltag. Der Stand kommt aus deinen Buchungen auf das Pocket Notgroschen. Hast du unter Wohlstand einen festen Stand eingetragen, gilt dieser."
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
        }
    }
}
