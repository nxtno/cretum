#include "device.h"

#include <QtCore/QSettings>

static const char *const LEFT_HANDED = "leftHanded";

Device::Device(QObject *parent)
    : QObject(parent)
    , m_leftHanded(QSettings().value(LEFT_HANDED, false).toBool())
{
}

void Device::setLeftHanded(bool leftHanded)
{
    if (leftHanded == m_leftHanded) {
        return;
    }
    m_leftHanded = leftHanded;
    QSettings().setValue(LEFT_HANDED, leftHanded);
    Q_EMIT leftHandedChanged();
}
