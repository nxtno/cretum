import bb.cascades 1.3

// "<  Heute, Do 24.12.  >"
Container {
    id: picker
    signal moved(int days)

    function show(text, nextAllowed) {
        dayText.text = text;
        nextDay.enabled = nextAllowed;
    }

    horizontalAlignment: HorizontalAlignment.Fill
    topMargin: ui.du(3)
    layout: StackLayout { orientation: LayoutOrientation.LeftToRight }

    Button {
        text: "<"
        preferredWidth: ui.du(12)
        onClicked: picker.moved(-1)
    }
    Label {
        id: dayText
        textStyle.fontSize: FontSize.Large
        verticalAlignment: VerticalAlignment.Center
        textStyle.textAlign: TextAlign.Center
        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
    }
    Button {
        id: nextDay
        text: ">"
        preferredWidth: ui.du(12)
        onClicked: picker.moved(1)
    }
}
