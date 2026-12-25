// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Lines drawn by donut.paintLines(), with a caption above and a scale below. Hidden without lines.
Container {
    id: chart
    property bool filled: false
    property int pixels: 1368            // width of the drawing
    property real space: 13              // height in design units
    property alias caption: captionLabel.text
    signal tapped()

    // scale: texts for parts of the same width; centered = the points are in the middle of the parts
    function show(lines, scale, centered) {
        filled = lines.length > 0;
        visible = filled;
        if (!filled) {
            return;
        }
        donut.paintLines(picture, pixels, ui.du(space), lines);
        scaleRow.removeAll();
        for (var i = 0; scale && i < scale.length; i++) {
            var part = partDefinition.createObject();
            part.text = scale[i];
            part.centered = centered === true;
            scaleRow.add(part);
        }
    }

    horizontalAlignment: HorizontalAlignment.Fill

    TextLabel {
        id: captionLabel
        visible: text != ""
        multiline: true
        textStyle.fontSize: FontSize.Small
        textStyle.color: Color.create(Logic.color("muted", device.dark))
        horizontalAlignment: device.rtl ? HorizontalAlignment.Right : HorizontalAlignment.Left
        bottomMargin: ui.du(0.5)
    }
    ImageView {
        id: picture
        horizontalAlignment: HorizontalAlignment.Fill
        preferredHeight: ui.du(chart.space)
        scalingMethod: ScalingMethod.Fill
        bottomMargin: 0
    }
    Container {
        id: scaleRow
        topMargin: 0
        horizontalAlignment: HorizontalAlignment.Fill
        layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
    }

    gestureHandlers: TapHandler { onTapped: chart.tapped() }
    attachedObjects: [
        ComponentDefinition {
            id: partDefinition
            ScalePart {}
        }
    ]
}
