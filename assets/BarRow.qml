// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Name, bar and amount in one line, so that many of them fit on a page.
Container {
    id: row
    property int index: 0
    property bool wideName: false
    property bool chosen: false
    signal tapped(int index)

    function show(r, units) {
        minHeight = ui.du(units);
        nameLabel.text = r.title;
        valueLabel.text = r.value;
        valueLabel.textStyle.color = Color.create(r.color);
        full.background = Color.create(r.color == Logic.color("bad", device.dark) ? Logic.color("ringBad", device.dark) : Logic.color("green", device.dark));
        detailLabel.text = r.detail;
        full.visible = r.ratio > 0;
        fullPart.spaceQuota = Math.max(0.01, r.ratio);
        empty.visible = r.ratio < 1;
        emptyPart.spaceQuota = Math.max(0.01, 1 - r.ratio);
    }

    horizontalAlignment: HorizontalAlignment.Fill
    background: Color.create(chosen ? Logic.color("selected", device.dark) : Logic.color("page", device.dark))
    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
    gestureHandlers: TapHandler { onTapped: row.tapped(row.index) }

    Container {
        verticalAlignment: VerticalAlignment.Center
        preferredWidth: ui.du(row.wideName ? 48 : 32)
        TextLabel { id: nameLabel; textStyle.fontSize: FontSize.Medium }
    }
    Container {
        verticalAlignment: VerticalAlignment.Center
        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
        layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
        Container {
            id: full
            layoutProperties: StackLayoutProperties { id: fullPart; spaceQuota: 1 }
            leftMargin: 0
            rightMargin: 0
            preferredHeight: ui.du(2)
        }
        Container {
            id: empty
            layoutProperties: StackLayoutProperties { id: emptyPart; spaceQuota: 1 }
            leftMargin: 0
            rightMargin: 0
            preferredHeight: ui.du(2)
            background: Color.create(Logic.color("track", device.dark))
        }
    }
    Container {
        verticalAlignment: VerticalAlignment.Center
        preferredWidth: ui.du(18)
        TextLabel {
            id: valueLabel
            horizontalAlignment: device.rtl ? HorizontalAlignment.Left : HorizontalAlignment.Right
            textStyle.fontSize: FontSize.Medium
            textStyle.fontWeight: FontWeight.W500
        }
    }
    Container {
        visible: detailLabel.text != ""
        verticalAlignment: VerticalAlignment.Center
        preferredWidth: ui.du(18)
        TextLabel {
            id: detailLabel
            horizontalAlignment: device.rtl ? HorizontalAlignment.Left : HorizontalAlignment.Right
            textStyle.fontSize: FontSize.Small
            textStyle.color: Color.create(Logic.color("muted", device.dark))
        }
    }
}
