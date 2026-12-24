#ifndef DEVICE_H
#define DEVICE_H

#include <QtCore/QObject>
#include <QtCore/QString>

// Settings that belong to this phone. They are not part of the backups.
class Device : public QObject
{
    Q_OBJECT
    Q_PROPERTY(bool leftHanded READ leftHanded WRITE setLeftHanded NOTIFY leftHandedChanged)
    Q_PROPERTY(bool dark READ dark WRITE setDark NOTIFY darkChanged)

public:
    explicit Device(QObject *parent = 0);

    bool leftHanded() const { return m_leftHanded; }
    void setLeftHanded(bool leftHanded);

    bool dark() const { return m_dark; }
    void setDark(bool dark);

    Q_INVOKABLE int option(const QString &name, int fallback) const;
    Q_INVOKABLE void setOption(const QString &name, int value);

Q_SIGNALS:
    void leftHandedChanged();
    void darkChanged();

private:
    void applyTheme() const;

    bool m_leftHanded;
    bool m_dark;
};

#endif
