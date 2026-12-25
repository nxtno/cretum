// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// Two languages side by side in LanguagePanel.qml
Container {
    id: pair
    signal tapped(string lang)

    horizontalAlignment: HorizontalAlignment.Fill
    topMargin: ui.du(1.5)
    layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
    PanelBox { onTapped: pair.tapped(lang) }
    PanelBox { onTapped: pair.tapped(lang) }
}
