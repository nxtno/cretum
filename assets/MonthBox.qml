// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One closed month in MonthsPanel.qml: name and saved money, on the other side whether the goal was reached.
Container {
    id: box
    property int key: 0
    property alias title: titleLabel.text
    signal tapped(int key)

    function show(month) {
        visible = month != null;
        key = month ? month.key : 0;
        titleLabel.text = month ? month.title : "";
        detailLabel.text = month ? month.detail : "";
        valueLabel.text = month ? month.value : "";
    }

    horizontalAlignment: HorizontalAlignment.Fill
    topMargin: ui.du(1)
    preferredHeight: ui.du(11.5)
    leftPadding: ui.du(2)
    rightPadding: ui.du(2)
    background: Color.create(Logic.color("panelBox", device.dark))
    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }

    Container {
        verticalAlignment: VerticalAlignment.Center
        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
        TextLabel {
            id: titleLabel
            bottomMargin: 0
            textStyle.fontSize: FontSize.Medium
            textStyle.color: Color.create("#FFFFFF")
        }
        TextLabel {
            id: detailLabel
            topMargin: 0
            textStyle.fontSize: FontSize.Small
            textStyle.color: Color.create(Logic.color("onPanel", device.dark))
        }
    }
    TextLabel {
        id: valueLabel
        verticalAlignment: VerticalAlignment.Center
        textStyle.fontSize: FontSize.Medium
        textStyle.fontWeight: FontWeight.W500
        textStyle.color: Color.create("#FFFFFF")
    }
    gestureHandlers: TapHandler { onTapped: box.tapped(box.key) }
}
