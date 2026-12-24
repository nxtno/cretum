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
        title: Logic.text("Notgroschen", device.lang)
        dismissAction: ActionItem {
            title: Logic.text("Abbrechen", device.lang)
            onTriggered: page.cancelled()
        }
        acceptAction: ActionItem {
            title: Logic.text("Speichern", device.lang)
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

            TextLabel {
                id: hint
                textStyle.fontSize: FontSize.Large
                visible: text != ""
                multiline: true
                textStyle.color: Color.create(Logic.color("bad", device.dark))
            }
            SectionTitle { title: Logic.text("Ziel in Monatsausgaben", device.lang) }
            TextField {
                textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
                id: count
                hintText: Logic.text("z. B. 3", device.lang)
                inputMode: TextFieldInputMode.NumbersAndPunctuation
                textStyle.fontSize: FontSize.Large
                input.submitKey: SubmitKey.Done
                onTextChanging: page.monthsText = text
            }
            TextLabel {
                multiline: true
                text: Logic.text("Eine Monatsausgabe ist dein Netto mal die Anteile von Fixkosten, Jahreskosten und Alltag. Der Stand kommt aus deinen Buchungen auf das Pocket Notgroschen. Hast du unter Wohlstand einen festen Stand eingetragen, gilt dieser.", device.lang)
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
        }
    }
}
