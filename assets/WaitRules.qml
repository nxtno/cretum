import bb.cascades 1.3
import "logic.js" as Logic

// How long a wish has to wait and from which price on.
Page {
    id: page
    property string daysText
    property string limitText
    property alias message: hint.text
    signal cancelled()
    signal changed()

    function start() {
        daysText = String(Logic.state.cfg.waitDays);
        limitText = String(Logic.state.cfg.waitLimit).replace(".", ",");
        days.text = daysText;
        limit.text = limitText;
        message = "";
    }

    function save() {
        var error = Logic.saveWaitRules(daysText, limitText);
        if (error) {
            message = error;
        } else {
            changed();
        }
    }

    titleBar: TitleBar {
        title: "Regeln der Warteliste"
        dismissAction: ActionItem {
            title: "Abbrechen"
            onTriggered: page.cancelled()
        }
        acceptAction: ActionItem {
            title: "Speichern"
            onTriggered: page.save()
        }
    }

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        leftPadding: ui.du(3)
        rightPadding: ui.du(3)

        SectionTitle { title: "Wartezeit in Tagen"; topPadding: ui.du(3) }
        TextField {
            id: days
            inputMode: TextFieldInputMode.NumbersAndPunctuation
            textStyle.fontSize: FontSize.Large
            input {
                submitKey: SubmitKey.Next
                onSubmitted: limit.requestFocus()
            }
            onTextChanging: page.daysText = text
        }
        SectionTitle { title: "Gilt ab diesem Preis" }
        TextField {
            id: limit
            inputMode: TextFieldInputMode.NumbersAndPunctuation
            textStyle.fontSize: FontSize.Large
            input.submitKey: SubmitKey.Done
            onTextChanging: page.limitText = text
        }
        Label {
            id: hint
            visible: text != ""
            multiline: true
            textStyle.fontSize: FontSize.Large
            textStyle.color: Color.create(Logic.color("bad", device.dark))
        }
    }
}
