// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// Label that starts at the right edge in Arabic. The system does not mirror pages by itself.
Label {
    horizontalAlignment: device.rtl ? HorizontalAlignment.Right : HorizontalAlignment.Left
    textStyle.textAlign: device.rtl ? TextAlign.Right : TextAlign.Left
}
