// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One trip: how much of the money and how much of the time is gone.
Container {
    id: row
    property int key: 0
    signal tapped()

    function show(t) {
        key = t.key;
        nameLabel.text = t.title;
        untilLabel.text = t.until;
        money.show(t.money, 5);
        time.visible = t.time !== undefined;
        if (time.visible) {
            time.show(t.time, 5);
        }
        detailLabel.text = t.detail;
        detailLabel.textStyle.color = Color.create(t.color);
    }

    horizontalAlignment: HorizontalAlignment.Fill
    topPadding: ui.du(1.5)

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
        Container {
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            TextLabel { id: nameLabel; textStyle.fontSize: FontSize.Medium; textStyle.fontWeight: FontWeight.W500 }
        }
        TextLabel {
            id: untilLabel
            textStyle.fontSize: FontSize.Small
            verticalAlignment: VerticalAlignment.Center
            textStyle.color: Color.create(Logic.color("muted", device.dark))
        }
    }
    BarRow { id: money }
    BarRow { id: time }
    TextLabel {
        id: detailLabel
        multiline: true
        textStyle.fontSize: FontSize.Small
        horizontalAlignment: device.rtl ? HorizontalAlignment.Right : HorizontalAlignment.Left
        bottomMargin: ui.du(1.5)
    }
    Divider { topMargin: 0; bottomMargin: 0 }

    gestureHandlers: TapHandler { onTapped: row.tapped() }
}
