import bb.cascades 1.3

Container {
    property string title
    property int result: 0      // 0 = not run, 1 = OK, 2 = failed
    property string detail

    topPadding: 14
    bottomPadding: 14
    horizontalAlignment: HorizontalAlignment.Fill

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
        Label {
            text: title
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
        }
        Label {
            text: result == 1 ? "OK" : (result == 2 ? "FEHLER" : "–")
            textStyle.fontWeight: FontWeight.Bold
            textStyle.color: result == 1 ? Color.create("#5E9A12") : (result == 2 ? Color.create("#C33B32") : Color.Gray)
        }
    }
    Label {
        visible: detail != ""
        text: detail
        multiline: true
        textStyle.base: SystemDefaults.TextStyles.SmallText
        textStyle.color: Color.Gray
    }
    Divider {}
}
