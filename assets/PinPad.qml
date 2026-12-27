// Cretum for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// The digits on the display, at the same places as on the keyboard of the phone, see pinKey() in native.js.
Container {
    id: pad
    signal typed(string key)   // a digit, "back" or "enter"

    horizontalAlignment: HorizontalAlignment.Fill
    background: Color.create("#000000")
    topPadding: ui.du(1)
    bottomPadding: ui.du(1)

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
        PinKey { text: "0"; letter: "Q"; onTapped: pad.typed("0") }
        PinKey { text: "1"; letter: "W"; onTapped: pad.typed("1") }
        PinKey { text: "2"; letter: "E"; onTapped: pad.typed("2") }
        PinKey { text: "3"; letter: "R"; onTapped: pad.typed("3") }
        PinKey {}
    }
    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
        PinKey {}
        PinKey { text: "4"; letter: "S"; onTapped: pad.typed("4") }
        PinKey { text: "5"; letter: "D"; onTapped: pad.typed("5") }
        PinKey { text: "6"; letter: "F"; onTapped: pad.typed("6") }
        PinKey { drawn: true; image: "asset:///images/lock_back.png"; onTapped: pad.typed("back") }
    }
    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
        PinKey {}
        PinKey { text: "7"; letter: "X"; onTapped: pad.typed("7") }
        PinKey { text: "8"; letter: "C"; onTapped: pad.typed("8") }
        PinKey { text: "9"; letter: "V"; onTapped: pad.typed("9") }
        PinKey { text: "OK"; onTapped: pad.typed("enter") }
    }
}
