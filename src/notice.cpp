// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
#include "notice.h"

#include <bb/platform/Notification>
#include <bb/system/InvokeRequest>

using bb::platform::Notification;
using bb::platform::NotificationError;

static const char *const KEY = "sunday";   // the same key: a new message replaces the old one

bool postNotice(const QString &title, const QString &body)
{
    bb::system::InvokeRequest open;   // what a tap in the Hub does, see <invoke-target> in bar-descriptor.xml
    open.setTarget("de.kakeibo.nativ.open");
    open.setAction("bb.action.OPEN");
    open.setMimeType("application/vnd.kakeibo.sunday");

    Notification::deleteFromInbox(KEY);
    Notification notice(KEY);
    notice.setTitle(title);
    notice.setBody(body);
    notice.setInvokeRequest(open);
    return notice.notify() == NotificationError::None;
}

void removeNotice()
{
    Notification::deleteFromInbox(KEY);
}
