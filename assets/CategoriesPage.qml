// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// All categories, the hidden ones faded at the end. A tap opens CategoryForm.qml.
Page {
    id: page
    property alias picker: list
    signal closed()
    signal edit(string category)    // "" = new

    function start() {
        list.start("");
    }

    function focusContent() {
        list.takeFocus();
    }

    function refresh() {
        list.clear();
    }

    titleBar: TitleBar {
        title: Logic.text("Kategorien", device.lang)
        dismissAction: ActionItem {
            title: Logic.text("Schließen", device.lang)
            onTriggered: page.closed()
        }
        acceptAction: ActionItem {
            title: Logic.text("Neu", device.lang)
            onTriggered: page.edit("")
        }
    }

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        CategoryPicker {
            id: list
            all: true
            space: 80
            onPicked: page.edit(value)
        }
        TextLabel {
            leftMargin: ui.du(3)
            rightMargin: ui.du(3)
            multiline: true
            text: Logic.text("Blasse Kategorien sind ausgeblendet und fehlen beim Buchen.", device.lang)
            textStyle.fontSize: FontSize.Small
            textStyle.color: Color.create(Logic.color("muted", device.dark))
        }
    }
}
