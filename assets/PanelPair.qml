// Cretum for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// Two boxes side by side in LanguagePanel.qml and CurrencyPanel.qml
Container {
    id: pair
    property real tall: 13
    signal tapped(string lang)

    horizontalAlignment: HorizontalAlignment.Fill
    topMargin: ui.du(1.5)
    layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
    PanelBox { tall: pair.tall; onTapped: pair.tapped(lang) }
    PanelBox { tall: pair.tall; onTapped: pair.tapped(lang) }
}
