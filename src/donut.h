#ifndef DONUT_H
#define DONUT_H

#include <QtCore/QObject>
#include <QtCore/QString>

// Draws the Pocket rings, because Cascades has no drawing canvas for QML.
class Donut : public QObject
{
    Q_OBJECT

public:
    explicit Donut(QObject *parent = 0) : QObject(parent) {}

    // Paints a ring into a Cascades ImageView. ratio 0..1 is the filled part,
    // mark 0..1 a small line on the ring (0 = none).
    Q_INVOKABLE void paint(QObject *imageView, int size, double ratio, const QString &color, double mark,
                           const QString &track, const QString &markColor) const;
};

#endif
