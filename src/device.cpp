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

int Device::option(const QString &name, int fallback) const
{
    return QSettings().value(name, fallback).toInt();
}

void Device::setOption(const QString &name, int value)
{
    QSettings().setValue(name, value);
}
