// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Columns side by side, mostly months. A tap on one shows its numbers above the columns.
Container {
    id: chart
    property variant texts: []
    property int chosen: -1
    property alias caption: captionLabel.text
    property real space: 28      // height of a full column in design units
    property alias captionVisible: captionLabel.visible
    signal picked(int index)

    // columns made by column() in logic.js; they are only made again if their number changes
    function fill(columns, index) {
        var list = [], i, c;
        if (row.count() != columns.length) {
            row.removeAll();
        }
        for (i = 0; i < columns.length; i++) {
            if (i >= row.count()) {
                c = columnDefinition.createObject();
                c.index = i;
                c.space = space;
                row.add(c);
            }
            row.at(i).show(columns[i]);
            list.push(columns[i].text);
        }
        texts = list;
        choose(index);
    }

    function choose(index) {
        chosen = index;
        for (var i = 0; i < row.count(); i++) {
            row.at(i).selected = i == index;
        }
        captionLabel.text = texts[index] || "";
    }

    horizontalAlignment: HorizontalAlignment.Fill

    TextLabel {
        id: captionLabel
        multiline: true
        textStyle.fontSize: FontSize.Medium
    }
    Container {
        id: row
        horizontalAlignment: HorizontalAlignment.Fill
        layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
    }

    attachedObjects: [
        ComponentDefinition {
            id: columnDefinition
            ChartColumn {
                onTapped: {
                    chart.choose(index);
                    chart.picked(index);
                }
            }
        }
    ]
}
