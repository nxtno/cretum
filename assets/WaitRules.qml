// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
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
        title: Logic.text("Regeln der Warteliste", device.lang)
        dismissAction: ActionItem {
            title: Logic.text("Schließen", device.lang)
            onTriggered: page.cancelled()
        }
        acceptAction: ActionItem {
            title: Logic.text("Speichern", device.lang)
            onTriggered: page.save()
        }
    }

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        leftPadding: ui.du(3)
        rightPadding: ui.du(3)

        SectionTitle { title: Logic.text("Wartezeit in Tagen", device.lang); topPadding: ui.du(3) }
        TextField {
            textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
            id: days
            inputMode: TextFieldInputMode.NumbersAndPunctuation
            textStyle.fontSize: FontSize.Large
            input {
                submitKey: SubmitKey.Next
                onSubmitted: limit.requestFocus()
            }
            onTextChanging: page.daysText = text
        }
        SectionTitle { title: Logic.text("Gilt ab diesem Preis", device.lang) }
        TextField {
            textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
            id: limit
            inputMode: TextFieldInputMode.NumbersAndPunctuation
            textStyle.fontSize: FontSize.Large
            input.submitKey: SubmitKey.Done
            onTextChanging: page.limitText = text
        }
        TextLabel {
            id: hint
            visible: text != ""
            multiline: true
            textStyle.fontSize: FontSize.Large
            textStyle.color: Color.create(Logic.color("bad", device.dark))
        }
    }
}
