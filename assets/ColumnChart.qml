import bb.cascades 1.3
import "logic.js" as Logic

// Twelve months side by side. A tap on a month shows its numbers above the columns.
Container {
    id: chart
    property variant texts: []
    property int chosen: -1
    property alias caption: captionLabel.text

    // columns from yearPage() in logic.js; they are made once and only change after that
    function fill(columns, index) {
        var list = [], i, c;
        for (i = 0; i < columns.length; i++) {
            if (i >= row.count()) {
                c = columnDefinition.createObject();
                c.index = i;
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
        captionLabel.text = texts[index];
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
            ChartColumn { onTapped: chart.choose(index) }
        }
    ]
}
