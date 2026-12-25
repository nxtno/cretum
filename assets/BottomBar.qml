// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Action bar with the date (or the language) in the right corner, opposite to the menu. The system keeps that corner
// for its own overflow button, so these pages hide the system bar and use this one.
Container {
    id: bar
    property bool canBook: false
    signal menu()
    signal book()
    property string corner: "date"    // name of the image: date, language or month
    signal cornerTapped()
    property string middle            // name of the image in the middle: search or tour, "" = none
    property string middleText
    signal middleTapped()

    horizontalAlignment: HorizontalAlignment.Fill
    verticalAlignment: VerticalAlignment.Bottom
    preferredHeight: ui.du(16)
    touchPropagationMode: TouchPropagationMode.PassThrough   // the round button is higher than the bar
    layout: DockLayout {}

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Bottom
        preferredHeight: ui.du(12)
        background: Color.create(Logic.color("bar", device.dark))
    }
    BarIcon {
        horizontalAlignment: HorizontalAlignment.Left
        image: device.dark ? "asset:///images/bar_menu_dark.png" : "asset:///images/bar_menu.png"
        onTapped: bar.menu()
    }
    BarIcon {
        horizontalAlignment: HorizontalAlignment.Right
        image: "asset:///images/bar_" + bar.corner + (device.dark ? "_dark.png" : ".png")
        onTapped: bar.cornerTapped()
    }
    Container {
        visible: bar.middle != ""
        horizontalAlignment: HorizontalAlignment.Center
        verticalAlignment: VerticalAlignment.Bottom
        preferredWidth: ui.du(24)
        preferredHeight: ui.du(12)
        topPadding: ui.du(1.5)
        ImageView {
            horizontalAlignment: HorizontalAlignment.Center
            preferredWidth: ui.du(6.75)
            preferredHeight: ui.du(6.75)
            bottomMargin: 0
            scalingMethod: ScalingMethod.AspectFit
            imageSource: bar.middle == "" ? "" : "asset:///images/bar_" + bar.middle + (device.dark ? "_dark.png" : ".png")
        }
        Label {
            horizontalAlignment: HorizontalAlignment.Center
            topMargin: ui.du(0.2)
            text: bar.middleText
            textStyle.fontSize: FontSize.XSmall
            textStyle.color: Color.create(Logic.color("", device.dark))
        }
        gestureHandlers: TapHandler { onTapped: bar.middleTapped() }
        shortcuts: Shortcut {
            key: "s"
            onTriggered: {
                if (bar.middle == "search") {
                    bar.middleTapped();
                }
            }
        }
    }
    Container {
        visible: bar.canBook
        horizontalAlignment: HorizontalAlignment.Center
        verticalAlignment: VerticalAlignment.Bottom
        preferredWidth: ui.du(18)
        preferredHeight: ui.du(16)
        ImageView {
            horizontalAlignment: HorizontalAlignment.Center
            preferredWidth: ui.du(12)
            preferredHeight: ui.du(12)
            bottomMargin: 0
            scalingMethod: ScalingMethod.AspectFit
            imageSource: "asset:///images/bar_add.png"
        }
        Label {
            horizontalAlignment: HorizontalAlignment.Center
            topMargin: ui.du(0.5)
            text: Logic.text("Buchen", device.lang)
            textStyle.fontSize: FontSize.XSmall
            textStyle.color: Color.create(Logic.color("", device.dark))
        }
        gestureHandlers: TapHandler { onTapped: bar.book() }
        shortcuts: Shortcut {
            key: "b"
            onTriggered: {
                if (bar.canBook) {
                    bar.book();
                }
            }
        }
    }
}
