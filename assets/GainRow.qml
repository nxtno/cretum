// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One asset: colour in the bar above, name, loss to one side and gain to the other, value and percentage.
Container {
    id: row
    property int key: 0
    signal tapped()

    function show(r) {
        key = r.key;
        nameLabel.text = r.title;
        valueLabel.text = r.value;
        gainLabel.text = r.gainText;
        gainLabel.textStyle.color = Color.create(r.color);
        sign.background = Color.create(r.swatch);
        hintLabel.text = r.hint;
        lossSide.visible = axis.visible = gainSide.visible = r.hint == "";
        loss.visible = r.gain < 0;
        lossPart.spaceQuota = Math.max(0.01, -r.gain);
        lossRest.spaceQuota = Math.max(0.01, 1 + Math.min(0, r.gain));
        gain.visible = r.gain > 0;
        gainPart.spaceQuota = Math.max(0.01, r.gain);
        gainRest.spaceQuota = Math.max(0.01, 1 - Math.max(0, r.gain));
    }

    horizontalAlignment: HorizontalAlignment.Fill
    minHeight: ui.du(8)
    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }

    Container {
        id: sign
        verticalAlignment: VerticalAlignment.Center
        preferredWidth: ui.du(2)
        preferredHeight: ui.du(2)
    }
    Container {
        verticalAlignment: VerticalAlignment.Center
        preferredWidth: ui.du(33)
        leftPadding: ui.du(1.5)
        rightPadding: ui.du(1.5)
        TextLabel { id: nameLabel; textStyle.fontSize: FontSize.Medium }
    }
    Container {
        verticalAlignment: VerticalAlignment.Center
        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
        layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
        TextLabel {
            id: hintLabel
            visible: text != ""
            textStyle.fontSize: FontSize.Small
            textStyle.color: Color.create(Logic.color("muted", device.dark))
        }
        Container {
            id: lossSide
            verticalAlignment: VerticalAlignment.Center
            leftMargin: 0
            rightMargin: 0
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
            Container { preferredHeight: ui.du(2); leftMargin: 0; rightMargin: 0; layoutProperties: StackLayoutProperties { id: lossRest; spaceQuota: 1 } }
            Container { id: loss; preferredHeight: ui.du(2); leftMargin: 0; rightMargin: 0; background: Color.create(Logic.color("ringBad", device.dark)); layoutProperties: StackLayoutProperties { id: lossPart; spaceQuota: 1 } }
        }
        Container {
            id: axis
            leftMargin: 0
            rightMargin: 0
            preferredWidth: 4
            preferredHeight: ui.du(5)
            background: Color.create(Logic.color("muted", device.dark))
        }
        Container {
            id: gainSide
            verticalAlignment: VerticalAlignment.Center
            leftMargin: 0
            rightMargin: 0
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
            Container { id: gain; preferredHeight: ui.du(2); leftMargin: 0; rightMargin: 0; background: Color.create(Logic.color("green", device.dark)); layoutProperties: StackLayoutProperties { id: gainPart; spaceQuota: 1 } }
            Container { preferredHeight: ui.du(2); leftMargin: 0; rightMargin: 0; layoutProperties: StackLayoutProperties { id: gainRest; spaceQuota: 1 } }
        }
    }
    Container {
        verticalAlignment: VerticalAlignment.Center
        preferredWidth: ui.du(17)
        TextLabel {
            id: gainLabel
            horizontalAlignment: device.rtl ? HorizontalAlignment.Left : HorizontalAlignment.Right
            textStyle.fontSize: FontSize.Medium
        }
    }
    Container {
        verticalAlignment: VerticalAlignment.Center
        preferredWidth: ui.du(19)
        TextLabel {
            id: valueLabel
            horizontalAlignment: device.rtl ? HorizontalAlignment.Left : HorizontalAlignment.Right
            textStyle.fontSize: FontSize.Medium
            textStyle.fontWeight: FontWeight.W500
        }
    }

    gestureHandlers: TapHandler {
        onTapped: {
            if (row.key) {
                row.tapped();
            }
        }
    }
}
