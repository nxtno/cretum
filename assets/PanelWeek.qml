// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// Seven days in DatePanel.qml
Container {
    id: week
    signal tapped(int key)

    horizontalAlignment: HorizontalAlignment.Fill
    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
    PanelDay { onTapped: week.tapped(key) }
    PanelDay { onTapped: week.tapped(key) }
    PanelDay { onTapped: week.tapped(key) }
    PanelDay { onTapped: week.tapped(key) }
    PanelDay { onTapped: week.tapped(key) }
    PanelDay { onTapped: week.tapped(key) }
    PanelDay { onTapped: week.tapped(key) }
}
