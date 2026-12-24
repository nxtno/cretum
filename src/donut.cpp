#include "donut.h"

#include <QtGui/QColor>
#include <QtGui/QImage>
#include <QtGui/QPainter>
#include <bb/ImageData>
#include <bb/cascades/Image>
#include <bb/cascades/ImageView>

using bb::cascades::Image;
using bb::cascades::ImageView;

void Donut::paint(QObject *imageView, int size, double ratio, const QString &color, double mark,
                  const QString &track, const QString &markColor) const
{
    ImageView *view = qobject_cast<ImageView *>(imageView);
    if (!view || size < 16) {
        return;
    }
    const double width = size * 0.055;
    const QRectF ring(width, width, size - 2 * width, size - 2 * width);

    QImage image(size, size, QImage::Format_ARGB32_Premultiplied);
    image.fill(0);
    {
        QPainter painter(&image);
        painter.setRenderHint(QPainter::Antialiasing);
        painter.setPen(QPen(QColor(track), width));
        painter.drawEllipse(ring);
        const double filled = qBound(0.0, ratio, 1.0);
        if (filled > 0) {
            // Qt angles: 1/16 degree, counter-clockwise, 90 degrees = top
            painter.setPen(QPen(QColor(color), width, Qt::SolidLine, Qt::FlatCap));
            painter.drawArc(ring, 90 * 16, -qRound(filled * 360 * 16));
        }
        if (mark > 0 && mark < 1) {
            painter.translate(size / 2.0, size / 2.0);
            painter.rotate(360 * mark);
            painter.setPen(QPen(QColor(markColor), size * 0.02));
            painter.drawLine(QPointF(0, -size / 2.0), QPointF(0, -size / 2.0 + 2 * width));
        }
    }
    // Qt keeps the pixels as BGRA, Cascades expects RGBA
    const QImage rgba = image.rgbSwapped();
    view->setImage(Image(bb::ImageData::fromPixels(rgba.bits(), bb::PixelFormat::RGBA_Premultiplied,
                                                   size, size, rgba.bytesPerLine())));
}
