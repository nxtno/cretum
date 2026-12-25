// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One spending of the week with the question if it was worth it. A second tap on the same answer takes it back.
Container {
    id: row
    property int key: 0      // of the booking, 0 = empty place
    property alias answers: choices
    signal rated(int key, string answer)

    function show(r) {
        key = r.key;
        nameLabel.text = r.title;
        detailLabel.text = r.detail;
        valueLabel.text = r.value;
        for (var i = 0; i < choices.count(); i++) {
            choices.at(i).selected = choices.at(i).name == r.answer;
        }
    }

    visible: key > 0
    horizontalAlignment: HorizontalAlignment.Fill
    minHeight: ui.du(13)
    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }

    Container {
        verticalAlignment: VerticalAlignment.Center
        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
        TextLabel { id: nameLabel; textStyle.fontSize: FontSize.Medium; bottomMargin: 0 }
        TextLabel {
            id: detailLabel
            topMargin: 0
            textStyle.fontSize: FontSize.Small
            textStyle.color: Color.create(Logic.color("muted", device.dark))
        }
    }
    TextLabel {
        id: valueLabel
        verticalAlignment: VerticalAlignment.Center
        textStyle.fontSize: FontSize.Medium
        textStyle.fontWeight: FontWeight.W500
    }
    Container {
        id: choices
        verticalAlignment: VerticalAlignment.Center
        preferredWidth: ui.du(56)
        leftMargin: ui.du(1.5)
        rightMargin: ui.du(1.5)
        layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
        CategoryTile { name: "Ja"; compact: true; onPicked: row.rated(row.key, value) }
        CategoryTile { name: "Geht so"; compact: true; onPicked: row.rated(row.key, value) }
        CategoryTile { name: "Nein"; compact: true; onPicked: row.rated(row.key, value) }
    }
}
