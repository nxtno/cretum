import bb.cascades 1.3
import "logic.js" as Logic

// What is left of the Everyday money, day by day, against the plan.
Container {
    id: chart
    property bool filled: false

    function show(lines) {
        filled = lines.length > 0;
        visible = filled;
        if (filled) {
            donut.paintLines(picture, 800, 156, lines);
        }
    }

    TextLabel {
        text: Logic.text("Alltag: Rest und Plan (gestrichelt)", device.lang)
        textStyle.fontSize: FontSize.Small
        textStyle.color: Color.create(Logic.color("muted", device.dark))
        horizontalAlignment: device.rtl ? HorizontalAlignment.Right : HorizontalAlignment.Left
        bottomMargin: ui.du(0.5)
    }
    ImageView {
        id: picture
        horizontalAlignment: HorizontalAlignment.Fill
        preferredHeight: ui.du(13)
        scalingMethod: ScalingMethod.Fill
    }
}
