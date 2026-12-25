// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One line of a transfer between two Pockets: the shares of both before and after, the arrow shows where the money goes.
Container {
    id: row
    property int way: 0      // see transferRow() in logic.js

    function show(t) {
        var shade = t.error != "" ? Logic.color("bad", device.dark) : Logic.color("", device.dark);
        way = t.way;
        nameLabel.text = t.label;
        fromLabel.text = t.fromAfter;
        fromBefore.text = Logic.text("vorher {0}", device.lang).replace("{0}", t.from);
        fromLabel.textStyle.color = Color.create(shade);
        toLabel.text = t.toAfter;
        toBefore.text = Logic.text("vorher {0}", device.lang).replace("{0}", t.to);
        toLabel.textStyle.color = Color.create(shade);
        errorLabel.text = t.error;
    }

    horizontalAlignment: HorizontalAlignment.Fill
    topPadding: ui.du(1.5)

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
        Container {
            verticalAlignment: VerticalAlignment.Center
            preferredWidth: ui.du(16)
            TextLabel { id: nameLabel; textStyle.fontSize: FontSize.Medium; textStyle.color: Color.create(Logic.color("muted", device.dark)) }
        }
        Container {
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Label { id: fromLabel; horizontalAlignment: HorizontalAlignment.Center; bottomMargin: 0; textStyle.fontSize: FontSize.Large; textStyle.fontWeight: FontWeight.W500 }
            Label { id: fromBefore; horizontalAlignment: HorizontalAlignment.Center; topMargin: 0; textStyle.fontSize: FontSize.Small; textStyle.color: Color.create(Logic.color("muted", device.dark)) }
        }
        Container {
            verticalAlignment: VerticalAlignment.Center
            preferredWidth: ui.du(12)
            Label {
                horizontalAlignment: HorizontalAlignment.Center
                text: (row.way < 0) == device.rtl ? "→" : "←"
                opacity: row.way == 0 ? 0.25 : 1
                textStyle.fontSize: FontSize.XXLarge
                textStyle.fontWeight: FontWeight.Bold
                textStyle.color: Color.create(row.way == 0 ? Logic.color("muted", device.dark) : Logic.color("green", device.dark))
            }
        }
        Container {
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Label { id: toLabel; horizontalAlignment: HorizontalAlignment.Center; bottomMargin: 0; textStyle.fontSize: FontSize.Large; textStyle.fontWeight: FontWeight.W500 }
            Label { id: toBefore; horizontalAlignment: HorizontalAlignment.Center; topMargin: 0; textStyle.fontSize: FontSize.Small; textStyle.color: Color.create(Logic.color("muted", device.dark)) }
        }
    }
    TextLabel {
        id: errorLabel
        visible: text != ""
        multiline: true
        textStyle.fontSize: FontSize.Medium
        textStyle.color: Color.create(Logic.color("bad", device.dark))
    }
}
