#ifndef DEVICE_H
#define DEVICE_H

#include <QtCore/QObject>

// Settings that belong to this phone. They are not part of the backups.
class Device : public QObject
{
    Q_OBJECT
    Q_PROPERTY(bool leftHanded READ leftHanded WRITE setLeftHanded NOTIFY leftHandedChanged)

public:
    explicit Device(QObject *parent = 0);

    bool leftHanded() const { return m_leftHanded; }
    void setLeftHanded(bool leftHanded);

Q_SIGNALS:
    void leftHandedChanged();

private:
    bool m_leftHanded;
};

#endif
