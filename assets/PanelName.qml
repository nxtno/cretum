// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Name of a weekday in DatePanel.qml
Label {
    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    leftMargin: 0
    rightMargin: 0
    textStyle.textAlign: TextAlign.Center
    textStyle.fontSize: FontSize.Small
    textStyle.color: Color.create(Logic.color("onPanel", device.dark))
}
