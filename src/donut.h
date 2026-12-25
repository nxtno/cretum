// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
#ifndef DONUT_H
#define DONUT_H

#include <QtCore/QObject>
#include <QtCore/QString>
#include <QtCore/QVariant>

// Draws the Pocket rings and the line chart, because Cascades has no drawing canvas for QML.
class Donut : public QObject
{
    Q_OBJECT

public:
    explicit Donut(QObject *parent = 0) : QObject(parent) {}

    // Paints a ring into a Cascades ImageView. ratio 0..1 is the filled part,
    // mark 0..1 a small line on the ring (0 = none).
    Q_INVOKABLE void paint(QObject *imageView, int size, double ratio, const QString &color, double mark,
                           const QString &track, const QString &markColor) const;

    // Paints lines and dots into a Cascades ImageView. Each entry is a list:
    // x1, y1, x2, y2 (0..1, from the top left), colour, width in pixels, dashed.
    // A line without length becomes a dot.
    Q_INVOKABLE void paintLines(QObject *imageView, int width, int height, const QVariantList &lines) const;
};

#endif
