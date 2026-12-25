// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
#pragma once

#include <QtCore/QObject>
#include <bb/system/InvokeManager>

namespace bb { namespace system { class InvokeRequest; } }

class Sunday : public QObject
{
    Q_OBJECT

public:
    explicit Sunday(QObject *parent = 0);

private Q_SLOTS:
    void onInvoked(const bb::system::InvokeRequest &request);

private:
    bb::system::InvokeManager m_invoke;
};
